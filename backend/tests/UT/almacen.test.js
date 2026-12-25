import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createStore } from "../../src/repositories/strategies.js";
import { loadConfig } from "../../src/config/index.js";

describe("createStore", () => {
  it("guarda, lee, lista (más reciente primero) y borra", () => {
    const store = createStore();
    const a = store.saveStrategy({ challenge: "uno", audience: "x", tone: "y", response: "r1" });
    const b = store.saveStrategy({ challenge: "dos", audience: "x", tone: "y", response: "r2", model: "m" });

    assert.match(a, /^strat_\d+_[0-9a-f]{8}$/);
    assert.notEqual(a, b);
    assert.deepEqual(
      store.listStrategies().map((s) => s.id),
      [b, a],
    );
    assert.equal(store.getStrategy(a).model, null);
    assert.equal(store.getStrategy(b).model, "m");
    assert.equal(store.deleteStrategy(a), true);
    assert.equal(store.deleteStrategy(a), false);
    assert.equal(store.countStrategies(), 1);
    store.close();
  });

  it("las consultas usan parámetros: un id con SQL no rompe nada", () => {
    const store = createStore();
    store.saveStrategy({ challenge: "uno", audience: "x", tone: "y", response: "r" });
    assert.equal(store.getStrategy("' OR '1'='1"), undefined);
    assert.equal(store.deleteStrategy("' OR '1'='1"), false);
    assert.equal(store.countStrategies(), 1);
    store.close();
  });

  it("crea la carpeta de datos y conserva lo guardado al reabrir", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oos-"));
    const file = path.join(dir, "nueva", "strategies.db");
    const first = createStore(file);
    const id = first.saveStrategy({ challenge: "uno", audience: "x", tone: "y", response: "r" });
    first.close();

    const second = createStore(file);
    assert.equal(second.getStrategy(id).response, "r");
    second.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("migra una base de datos antigua sin la columna model", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "oos-"));
    const file = path.join(dir, "vieja.db");
    const old = new DatabaseSync(file);
    old.exec(`CREATE TABLE strategies (
      id TEXT PRIMARY KEY, challenge TEXT NOT NULL, audience TEXT NOT NULL, tone TEXT NOT NULL,
      response TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      INSERT INTO strategies (id, challenge, audience, tone, response) VALUES ('viejo', 'reto', 'a', 't', 'resp');`);
    old.close();

    const store = createStore(file);
    assert.equal(store.getStrategy("viejo").model, null);
    const id = store.saveStrategy({ challenge: "nuevo", audience: "a", tone: "t", model: "m", response: "r" });
    assert.equal(store.getStrategy(id).model, "m");
    store.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe("loadConfig", () => {
  it("usa valores por defecto sensatos", () => {
    const c = loadConfig({});
    assert.equal(c.port, 8080);
    assert.equal(c.model, "qwen2.5:0.5b");
    assert.equal(c.corsOrigin, "*");
    assert.equal(c.generateTimeoutMs, 120000);
    assert.match(c.dbPath, /strategies\.db$/);
  });

  it("toma los valores del entorno", () => {
    const c = loadConfig({
      PORT: "9000",
      OLLAMA_BASE_URL: "http://o",
      OPENCLAW_DASHBOARD_URL: "http://c",
      OLLAMA_MODEL: "m",
      CORS_ORIGIN: "http://front",
      DB_PATH: "/tmp/x.db",
      GENERATE_TIMEOUT_MS: "5",
    });
    assert.deepEqual(c, {
      port: 9000,
      ollamaBase: "http://o",
      openclawBase: "http://c",
      model: "m",
      corsOrigin: "http://front",
      dbPath: "/tmp/x.db",
      generateTimeoutMs: 5,
    });
  });
});
