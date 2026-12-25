import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isModelName, parsePagination, strategyError } from "../../src/validators/strategy.js";
import { buildMessages } from "../../src/services/prompt.js";

const valid = { challenge: "Quiero crecer", audience: "pymes", tone: "ejecutivo", model: "m:1" };

describe("strategyError", () => {
  it("acepta los límites exactos", () => {
    assert.equal(strategyError({ ...valid, challenge: "a".repeat(10) }), null);
    assert.equal(strategyError({ ...valid, challenge: "a".repeat(2000), audience: "b".repeat(100) }), null);
  });

  it("rechaza un carácter de menos o de más", () => {
    assert.match(strategyError({ ...valid, challenge: "a".repeat(9) }), /al menos 10/);
    assert.match(strategyError({ ...valid, challenge: "a".repeat(2001) }), /hasta 2000/);
    assert.match(strategyError({ ...valid, tone: "b".repeat(101) }), /tone/);
  });

  it("los espacios no cuentan como texto", () => {
    assert.match(strategyError({ ...valid, challenge: "   corto      " }), /al menos 10/);
    assert.match(strategyError({ ...valid, audience: "   " }), /audience/);
  });

  it("rechaza tipos que no son texto", () => {
    assert.match(strategyError({ ...valid, challenge: ["a".repeat(20)] }), /challenge/);
    assert.match(strategyError({ ...valid, audience: { a: 1 } }), /audience/);
    assert.match(strategyError({ ...valid, model: 5 }), /model/);
  });
});

describe("isModelName", () => {
  it("solo admite los caracteres de un nombre de Ollama", () => {
    assert.equal(isModelName("library/llama3.2:latest"), true);
    for (const bad of ["", "con espacio", "a;b", "ñ", "a".repeat(101), null]) {
      assert.equal(isModelName(bad), false);
    }
  });
});

describe("parsePagination", () => {
  it("usa los valores por defecto y respeta los topes", () => {
    assert.deepEqual(parsePagination({}), { limit: 50, offset: 0 });
    assert.deepEqual(parsePagination({ limit: "500", offset: "-3" }), { limit: 100, offset: 0 });
    assert.deepEqual(parsePagination({ limit: "-1", offset: "abc" }), { limit: 1, offset: 0 });
  });
});

describe("buildMessages", () => {
  it("incluye el reto recortado, la audiencia y el tono", () => {
    const [system, user] = buildMessages({ challenge: "  Vender más  ", audience: "pymes", tone: "tecnico" });
    assert.equal(system.role, "system");
    assert.match(user.content, /^Reto: Vender más\nAudiencia objetivo: pymes\nTono: tecnico\n/);
  });
});
