import express, { Request, Response, NextFunction } from "express";
import swaggerUi from "swagger-ui-express";
import axios from "axios";
import { openApiSpec } from "./openapi.js";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { Pool } from "pg";

type Network = "algorand" | "voi";
type RegisterTier = "standard" | "special";

const PORT = Number(process.env.PORT || "8080");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const DECIMALS = 6;

function mustEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}

function normBaseUrl(s: string) {
  return s.replace(/\/+$/, "");
}

function indexerBase(network: Network) {
  return normBaseUrl(
    network === "algorand" ? mustEnv("INDEXER_ALGO_BASE") : mustEnv("INDEXER_VOI_BASE")
  );
}

function algodBase(network: Network) {
  return normBaseUrl(
    network === "algorand" ? mustEnv("ALGOD_ALGO_BASE") : mustEnv("ALGOD_VOI_BASE")
  );
}

function treasury(network: Network) {
  return network === "algorand" ? mustEnv("TREASURY_ALGO") : mustEnv("TREASURY_VOI");
}

function maxRoundAge(): number {
  return Number(process.env.MAX_ROUND_AGE || "1000");
}

function requireFirstOutgoing(): boolean {
  return (process.env.REQUIRE_FIRST_OUTGOING || "true") === "true";
}

function activeWindowSeconds(): number {
  return Number(process.env.ACTIVE_WINDOW_SECONDS || "300");
}

function scoreCapPerMinute(): number {
  return Number(process.env.SCORE_CAP_PER_MINUTE || "5");
}

function tokenTTLSeconds(): number {
  return Number(process.env.ACCESS_TOKEN_TTL_SECONDS || "86400");
}

function jwtSecret(): string {
  return mustEnv("JWT_SECRET");
}

function stdMin(network: Network): bigint {
  if (network === "algorand") return BigInt(process.env.MIN_PAYMENT_ALGO || "1000000");
  return BigInt(process.env.MIN_PAYMENT_VOI || "500000000");
}

function specialMin(network: Network): bigint {
  if (network === "algorand") return BigInt(process.env.SPECIAL_PAYMENT_ALGO || "10000000");
  return BigInt(process.env.SPECIAL_PAYMENT_VOI || "5000000000");
}

function renewMin(network: Network): bigint {
  if (network === "algorand") return BigInt(process.env.RENEW_PAYMENT_ALGO || "1000");
  return BigInt(process.env.RENEW_PAYMENT_VOI || "500000");
}

function humanAmount(baseUnits: string | bigint): string {
  const n = typeof baseUnits === "bigint" ? Number(baseUnits) : Number(baseUnits);
  return (n / 10 ** DECIMALS).toString();
}

async function fetchLastRound(network: Network): Promise<number> {
  const url = `${algodBase(network)}/v2/status`;
  const res = await axios.get(url);
  const lr = res.data?.["last-round"];
  if (typeof lr !== "number") throw new Error("Invalid algod /v2/status response");
  return lr;
}

async function fetchTxn(network: Network, txid: string): Promise<any> {
  const url = `${indexerBase(network)}/v2/transactions/${encodeURIComponent(txid)}`;
  const res = await axios.get(url);
  return res.data;
}

async function hasPriorOutgoing(network: Network, address: string, beforeRound: number): Promise<boolean> {
  const url = `${indexerBase(network)}/v2/transactions`;
  const params: any = {
    address,
    "address-role": "sender",
    "max-round": Math.max(0, beforeRound - 1),
    limit: 1,
  };

  const res = await axios.get(url, { params });
  const txns = res.data?.transactions;
  return Array.isArray(txns) && txns.length > 0;
}

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.get("/ping", (_req, res) => res.send("pong"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.get("/api-docs/spec", (_req, res) => res.json(openApiSpec));

app.listen(PORT, () => {
  console.log(`openclaw-observer listening on :${PORT}`);
});