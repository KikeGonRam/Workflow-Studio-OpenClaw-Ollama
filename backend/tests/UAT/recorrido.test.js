import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "../helpers.js";

// Recorrido completo de una persona, con un Ollama simulado.
describe("de la idea al historial", () => {
  let server;
  let id;
  before(async () => {
    server = await startServer();
  });
  after(async () => {
    await server.close();
  });

  it("comprueba que Ollama y OpenClaw responden", async () => {
    const { body } = await server.request("GET", "/api/integrations/status");
    assert.equal(body.ollama.online, true);
    assert.equal(body.openclaw.online, true);
  });

  it("cambia de modelo y genera una propuesta con él", async () => {
    await server.request("POST", "/api/config/model", { model: "llama3.2:latest" });
    const { status, body } = await server.request("POST", "/api/ai/strategy", {
      challenge: "Quiero automatizar el seguimiento de clientes",
      audience: "pymes",
      tone: "comercial",
    });
    assert.equal(status, 200);
    assert.equal(body.data.model, "llama3.2:latest");
    assert.equal(body.data.content, "Propuesta de prueba");
    id = body.data.id;
  });

  it("la encuentra en el historial y en las estadísticas", async () => {
    const list = await server.request("GET", "/api/strategies?limit=5");
    assert.deepEqual(list.body.data.map((s) => s.id), [id]);
    const stats = await server.request("GET", "/api/stats");
    assert.equal(stats.body.data.total, 1);
    assert.equal(stats.body.data.by_audience[0].audience, "pymes");
  });

  it("la borra y ya no existe", async () => {
    assert.equal((await server.request("DELETE", `/api/strategies/${id}`)).status, 200);
    assert.equal((await server.request("GET", `/api/strategies/${id}`)).status, 404);
  });
});
