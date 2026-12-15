import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";
import { Client } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";

const hostname = "127.0.0.1";
const server = createServer();
let app;
let baseUrl;

beforeAll(async () => {
  process.loadEnvFile(".env.development");
  server.listen(0, hostname);
  await once(server, "listening");

  const { port } = server.address();
  app = next({ dev: false, hostname, port, httpServer: server });
  await app.prepare();
  server.on("request", app.getRequestHandler());
  baseUrl = `http://${hostname}:${port}`;
}, 30_000);

afterAll(async () => {
  try {
    if (server.listening) await server[Symbol.asyncDispose]();
  } finally {
    await app?.close();
  }
});

test("a home retorna 200 e mostra Em Construção", async () => {
  const response = await fetch(baseUrl, {
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch(/<h1\b[^>]*>Em Construção<\/h1>/);
}, 20_000);

test("GET /api/v1/status retorna a hora atual e o estado do PostgreSQL", async () => {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });
  await client.connect();
  try {
    const start = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`, {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    const timestamp = Date.parse(body.updated_at);
    expect(timestamp).toBeGreaterThanOrEqual(start);
    expect(timestamp).toBeLessThanOrEqual(Date.now());

    const {
      rows: [settings],
    } = await client.query(`
      SELECT version(), current_setting('max_connections')::int AS max_connections
    `);
    const database = body.dependencies.database;
    expect(database.version).toBe(settings.version.split(" ")[1]);
    expect(database.max_connections).toBe(settings.max_connections);
    // A conexão do teste e a da rota estão abertas durante a consulta.
    expect(Number.isInteger(database.opened_connections)).toBe(true);
    expect(database.opened_connections).toBeGreaterThanOrEqual(2);
    expect(database.opened_connections).toBeLessThanOrEqual(
      settings.max_connections,
    );
  } finally {
    await client.end();
  }
}, 15_000);

test("consulta o status sem asserção para validar o ESLint", async () => {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  await response.json();
});

test("uma rota inexistente retorna 404", async () => {
  const response = await fetch(`${baseUrl}/rota-inexistente`, {
    redirect: "manual",
    signal: AbortSignal.timeout(5_000),
  });
  await response.body?.cancel();

  expect(response.status).toBe(404);
});
