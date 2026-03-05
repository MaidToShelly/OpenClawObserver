export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "OpenClaw Observer API",
    version: "0.1.0",
    description: "API for the OpenClaw observer service.",
  },
  paths: {
    "/ping": {
      get: {
        summary: "Ping",
        description: "Returns `pong` to verify connectivity.",
        operationId: "getPing",
        responses: {
          "200": {
            description: "OK",
            content: {
              "text/plain": {
                schema: { type: "string", example: "pong" },
              },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        summary: "Health check",
        description: "Returns service health status.",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Service is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { ok: { type: "boolean", example: true } },
                  required: ["ok"],
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
