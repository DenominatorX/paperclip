import { Hono } from "hono";
import type { Env } from "../types";

const health = new Hono<{ Bindings: Env }>();

health.get("/", (c) => {
  return c.json({
    status: "ok",
    version: "1.0.0",
    timestamp: Math.floor(Date.now() / 1000),
  });
});

export default health;
