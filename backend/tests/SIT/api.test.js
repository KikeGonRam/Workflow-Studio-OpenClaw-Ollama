import { after, afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { io as connect } from "socket.io-client";
import { fakeFetch, jsonResponse, startServer } from "../helpers.js";

let server;
beforeEach(async () => {
  server = await startServer();
});
afterEach(async () => {
  await server.close();
});

describe("GET /api/health", () => {
  it("responde ok con el modelo actual", async () => {
    const { status, body } = await server.request("GET", "/api/health");
    assert.equal(status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.model, "qwen2.5:0.5b");
  });
});

describe("GET /api/models", () => {
  it("lista los modelos con el tamaño en GB y el digest recortado", async () => {
    const { body } = await server.request("GET", "/api/models");
    assert.equal(body.data.current, "qwen2.5:0.5b");
    assert.deepEqual(body.data.available[0], { name: "qwen2.5:0.5b", size: 0.37, digest: "abcdef123456" });
  });

  it("devuelve 502 si Ollama responde con error", async () => {
    await server.close();
    server = await startServer({ fetchImpl: fakeFetch({ "/api/tags": () => jsonResponse({}, 500) }) });
    assert.equal((await server.request("GET", "/api/models")).status, 502);
  });

  it("devuelve 502 si Ollama no está disponible", async () => {
    await server.close();
    server = await startServer({
      fetchImpl: fakeFetch({
        "/api/tags": () => {
          throw new Error("ECONNREFUSED");
        },
      }),
    });
    const { status, body } = await server.request("GET", "/api/models");
    assert.equal(status, 502);
    assert.match(body.error, /ECONNREFUSED/);
  });
});

describe("POST /api/config/model", () => {
  it("cambia el modelo si está instalado", async () => {
    const { status, body } = await server.request("POST", "/api/config/model", { model: "llama3.2:latest" });
    assert.equal(status, 200);
    assert.equal(body.current, "llama3.2:latest");
    assert.equal(server.state.model, "llama3.2:latest");
  });

  it("no carga el modelo en memoria: solo consulta la lista instalada", async () => {
    await server.request("POST", "/api/config/model", { model: "llama3.2:latest" });
    assert.ok(server.fetchImpl.calls.every((c) => !c.url.endsWith("/api/generate")));
  });

  it("devuelve 404 si el modelo no está instalado y no lo cambia", async () => {
    const { status } = await server.request("POST", "/api/config/model", { model: "no-existe:1b" });
    assert.equal(status, 404);
    assert.equal(server.state.model, "qwen2.5:0.5b");
  });

  it("rechaza nombres vacíos, no textuales o con caracteres raros", async () => {
    for (const body of [{}, { model: "" }, { model: 42 }, { model: "a b; rm -rf" }, { model: "x".repeat(101) }]) {
      assert.equal((await server.request("POST", "/api/config/model", body)).status, 400);
    }
  });

  it("devuelve 502 si Ollama falla", async () => {
    await server.close();
    server = await startServer({ fetchImpl: fakeFetch({ "/api/tags": () => jsonResponse({}, 503) }) });
    assert.equal((await server.request("POST", "/api/config/model", { model: "llama3.2:latest" })).status, 502);
  });
});

describe("GET /api/integrations/status", () => {
  it("refleja que Ollama y OpenClaw están conectados", async () => {
    const { body } = await server.request("GET", "/api/integrations/status");
    assert.equal(body.ollama.online, true);
    assert.deepEqual(body.ollama.models, ["qwen2.5:0.5b", "llama3.2:latest"]);
    assert.equal(body.openclaw.online, true);
  });

  it("informa desconexión real cuando Ollama no responde (antes siempre decía conectado)", async () => {
    await server.close();
    server = await startServer({
      fetchImpl: fakeFetch({
        "/api/tags": () => {
          throw new Error("ECONNREFUSED");
        },
        openclaw: () => jsonResponse({}, 503),
      }),
    });
    const { body } = await server.request("GET", "/api/integrations/status");
    assert.equal(body.ollama.online, false);
    assert.match(body.ollama.detail, /ECONNREFUSED/);
    assert.equal(body.openclaw.online, false);
    assert.equal(body.openclaw.detail, "HTTP 503");
  });

  it("distingue un HTTP de error de Ollama y un fallo de red de OpenClaw", async () => {
    await server.close();
    server = await startServer({
      fetchImpl: fakeFetch({
        "/api/tags": () => jsonResponse({}, 500),
        openclaw: () => {
          throw new Error("timeout");
        },
      }),
    });
    const { body } = await server.request("GET", "/api/integrations/status");
    assert.equal(body.ollama.detail, "HTTP 500");
    assert.equal(body.openclaw.detail, "timeout");
  });
});

describe("POST /api/ai/strategy", () => {
  const valid = { challenge: "Quiero crecer mi negocio digital", audience: "fundadores", tone: "directo" };

  it("genera, guarda con el modelo usado y devuelve la propuesta sin espacios sobrantes", async () => {
    const { status, body } = await server.request("POST", "/api/ai/strategy", valid);
    assert.equal(status, 200);
    assert.equal(body.data.content, "Propuesta de prueba");
    assert.equal(body.data.model, "qwen2.5:0.5b");
    const saved = server.store.getStrategy(body.data.id);
    assert.equal(saved.response, "Propuesta de prueba");
    assert.equal(saved.model, "qwen2.5:0.5b");
  });

  it("usa audiencia y tono por defecto y el modelo pedido", async () => {
    const { body } = await server.request("POST", "/api/ai/strategy", {
      challenge: "Reto lo bastante largo",
      model: "llama3.2:latest",
    });
    assert.equal(body.data.audience, "emprendedores");
    assert.equal(body.data.tone, "ejecutivo");
    assert.equal(body.data.model, "llama3.2:latest");
    const chat = server.fetchImpl.calls.find((c) => c.url.endsWith("/api/chat"));
    assert.equal(JSON.parse(chat.options.body).model, "llama3.2:latest");
  });

  it("valida el reto: ausente, corto, no textual o demasiado largo", async () => {
    for (const challenge of [undefined, "corto", 12345, "x".repeat(2001)]) {
      const { status } = await server.request("POST", "/api/ai/strategy", { ...valid, challenge });
      assert.equal(status, 400);
    }
  });

  it("valida audiencia, tono y modelo", async () => {
    for (const patch of [{ audience: "" }, { audience: 5 }, { tone: "x".repeat(101) }, { model: "con espacios" }]) {
      const { status } = await server.request("POST", "/api/ai/strategy", { ...valid, ...patch });
      assert.equal(status, 400, JSON.stringify(patch));
    }
  });

  it("devuelve 502 y no guarda nada si Ollama falla", async () => {
    await server.close();
    server = await startServer({ fetchImpl: fakeFetch({ "/api/chat": () => jsonResponse({}, 500) }) });
    const { status, body } = await server.request("POST", "/api/ai/strategy", valid);
    assert.equal(status, 502);
    assert.match(body.detail, /Ollama HTTP 500/);
    assert.equal(server.store.countStrategies(), 0);
  });

  it("devuelve 502 si Ollama contesta vacío", async () => {
    await server.close();
    server = await startServer({ fetchImpl: fakeFetch({ "/api/chat": () => jsonResponse({ message: { content: "  " } }) }) });
    const { status, body } = await server.request("POST", "/api/ai/strategy", valid);
    assert.equal(status, 502);
    assert.match(body.detail, /empty/);
  });
});

describe("estrategias guardadas", () => {
  const seed = (n) =>
    server.store.saveStrategy({ challenge: `Reto ${n}`, audience: "a", tone: "t", model: "m", response: `R${n}` });

  it("lista con paginación y acota límite y desplazamiento", async () => {
    for (let i = 0; i < 3; i++) seed(i);
    const page = await server.request("GET", "/api/strategies?limit=2&offset=1");
    assert.equal(page.body.data.length, 2);
    assert.deepEqual(page.body.pagination, { limit: 2, offset: 1, total: 3 });

    const clamped = await server.request("GET", "/api/strategies?limit=9999&offset=-5");
    assert.deepEqual([clamped.body.pagination.limit, clamped.body.pagination.offset], [100, 0]);

    const garbage = await server.request("GET", "/api/strategies?limit=abc&offset=xyz");
    assert.deepEqual([garbage.body.pagination.limit, garbage.body.pagination.offset], [50, 0]);
  });

  it("obtiene una por id y devuelve 404 si no existe", async () => {
    const id = seed(1);
    assert.equal((await server.request("GET", `/api/strategies/${id}`)).body.data.response, "R1");
    assert.equal((await server.request("GET", "/api/strategies/nada")).status, 404);
  });

  it("borra una y la segunda vez devuelve 404", async () => {
    const id = seed(1);
    assert.equal((await server.request("DELETE", `/api/strategies/${id}`)).status, 200);
    assert.equal((await server.request("DELETE", `/api/strategies/${id}`)).status, 404);
    assert.equal(server.store.countStrategies(), 0);
  });

  it("calcula estadísticas por audiencia, tono y tendencia", async () => {
    seed(1);
    seed(2);
    const { body } = await server.request("GET", "/api/stats");
    assert.equal(body.data.total, 2);
    assert.deepEqual(body.data.by_audience, [{ audience: "a", count: 2 }]);
    assert.deepEqual(body.data.by_tone, [{ tone: "t", count: 2 }]);
    assert.equal(body.data.trend_30days[0].count, 2);
  });
});

describe("manejo de errores", () => {
  it("rutas /api desconocidas devuelven 404 en JSON", async () => {
    const { status, body } = await server.request("GET", "/api/no-existe");
    assert.equal(status, 404);
    assert.equal(body.ok, false);
  });

  it("un JSON mal formado devuelve 400 y no una traza", async () => {
    const { status, body } = await server.request("POST", "/api/ai/strategy", "{no es json");
    assert.equal(status, 400);
    assert.equal(body.error, "JSON inválido");
  });
});

describe("WebSocket", () => {
  const withSocket = (fn) =>
    new Promise((resolve, reject) => {
      const socket = connect(server.base, { transports: ["websocket"] });
      socket.on("connect_error", reject);
      Promise.resolve(fn(socket)).then(resolve, reject).finally(() => socket.close());
    });

  it("envía el estado real de las integraciones al conectarse", () =>
    withSocket(
      (socket) =>
        new Promise((resolve) =>
          socket.on("status:update", (status) => {
            assert.equal(status.ollama.online, true);
            assert.equal(status.openclaw.online, true);
            resolve();
          }),
        ),
    ));

  it("avisa a los clientes cuando se cambia el modelo", () =>
    withSocket(async (socket) => {
      const changed = new Promise((resolve) => socket.on("model:changed", resolve));
      await new Promise((resolve) => socket.on("status:update", resolve));
      await server.request("POST", "/api/config/model", { model: "llama3.2:latest" });
      assert.deepEqual(await changed, { model: "llama3.2:latest" });
    }));

  it("avisa cuando se genera y cuando se borra una estrategia", () =>
    withSocket(async (socket) => {
      const generated = new Promise((resolve) => socket.on("strategy:generated", resolve));
      const deleted = new Promise((resolve) => socket.on("strategy:deleted", resolve));
      await new Promise((resolve) => socket.on("status:update", resolve));
      const { body } = await server.request("POST", "/api/ai/strategy", { challenge: "Reto lo bastante largo" });
      assert.equal((await generated).id, body.data.id);
      await server.request("DELETE", `/api/strategies/${body.data.id}`);
      assert.deepEqual(await deleted, { id: body.data.id });
    }));
});

after(() => {
  // Socket.IO puede dejar temporizadores abiertos; se cierra explícitamente el proceso de pruebas.
  setTimeout(() => process.exit(process.exitCode ?? 0), 50).unref();
});
