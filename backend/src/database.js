import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Almacén de estrategias sobre SQLite (módulo `node:sqlite`, sin dependencias nativas).
 *
 * Se crea con una ruta de archivo, o con ":memory:" para las pruebas.
 * Las bases de datos creadas por versiones anteriores se migran al abrirlas.
 */
export function createStore(dbPath = ":memory:") {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS strategies (
      id TEXT PRIMARY KEY,
      challenge TEXT NOT NULL,
      audience TEXT NOT NULL,
      tone TEXT NOT NULL,
      response TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_strategies_created ON strategies(created_at DESC);
  `);

  // Migración: las versiones antiguas no guardaban el modelo usado.
  const columns = db.prepare("PRAGMA table_info(strategies)").all();
  if (!columns.some((c) => c.name === "model")) {
    db.exec("ALTER TABLE strategies ADD COLUMN model TEXT");
  }

  const COLUMNS = "id, challenge, audience, tone, model, response, created_at";

  return {
    /** Guarda una estrategia y devuelve su id. */
    saveStrategy({ challenge, audience, tone, model = null, response }) {
      const id = `strat_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      db.prepare(
        "INSERT INTO strategies (id, challenge, audience, tone, model, response) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(id, challenge, audience, tone, model, response);
      return id;
    },

    /** Lista las estrategias, de la más reciente a la más antigua. */
    listStrategies(limit = 50, offset = 0) {
      return db
        .prepare(`SELECT ${COLUMNS} FROM strategies ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?`)
        .all(limit, offset);
    },

    /** Devuelve una estrategia o `undefined` si no existe. */
    getStrategy(id) {
      return db.prepare(`SELECT ${COLUMNS} FROM strategies WHERE id = ?`).get(id);
    },

    /** Borra una estrategia. Devuelve `true` si existía. */
    deleteStrategy(id) {
      return db.prepare("DELETE FROM strategies WHERE id = ?").run(id).changes > 0;
    },

    countStrategies() {
      return db.prepare("SELECT COUNT(*) AS count FROM strategies").get().count;
    },

    /** Totales, reparto por audiencia y tono, y tendencia de los últimos 30 días. */
    getStats() {
      return {
        total: db.prepare("SELECT COUNT(*) AS count FROM strategies").get().count,
        by_audience: db
          .prepare("SELECT audience, COUNT(*) AS count FROM strategies GROUP BY audience ORDER BY count DESC")
          .all(),
        by_tone: db.prepare("SELECT tone, COUNT(*) AS count FROM strategies GROUP BY tone ORDER BY count DESC").all(),
        trend_30days: db
          .prepare(
            `SELECT DATE(created_at) AS date, COUNT(*) AS count FROM strategies
             WHERE created_at >= datetime('now', '-30 days')
             GROUP BY DATE(created_at) ORDER BY date ASC`,
          )
          .all(),
      };
    },

    close() {
      db.close();
    },
  };
}
