import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";
import { afterAll, beforeAll, expect, test } from "vitest";

const hostname = "127.0.0.1";
const server = createServer();
let app;
let baseUrl;

beforeAll(async () => {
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

test("uma rota inexistente retorna 404", async () => {
  const response = await fetch(`${baseUrl}/rota-inexistente`, {
    redirect: "manual",
    signal: AbortSignal.timeout(5_000),
  });
  await response.body?.cancel();

  expect(response.status).toBe(404);
});
