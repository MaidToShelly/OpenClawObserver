create extension if not exists pgcrypto;

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  network text not null check (network in ('algorand','voi')),
  agent_address text not null,
  owner_address text not null,
  registration_tier text not null check (registration_tier in ('standard','special')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz,
  unique (network, agent_address)
);

create table if not exists payments (
  txid text primary key,
  purpose text not null check (purpose in ('register','renew')),
  network text not null check (network in ('algorand','voi')),
  sender text not null,
  receiver text not null,
  amount bigint not null,
  confirmed_round bigint not null,
  account_id uuid not null references accounts(id),
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts(id),
  type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);