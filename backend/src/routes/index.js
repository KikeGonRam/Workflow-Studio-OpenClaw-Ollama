import { Router } from "express";

/** Une cada ruta de `/api` con su controlador. */
export function createRoutes({ system, models, strategies }) {
  const router = Router();

  router.get("/health", system.health);
  router.get("/integrations/status", system.integrations);

  router.get("/models", models.list);
  router.post("/config/model", models.change);

  router.post("/ai/strategy", strategies.generate);
  router.get("/strategies", strategies.list);
  router.get("/strategies/:id", strategies.show);
  router.delete("/strategies/:id", strategies.remove);
  router.get("/stats", strategies.stats);

  return router;
}
