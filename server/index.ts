/**
 * CarePoint Dental Clinic - Server Entry Point
 * Bun runtime with bun:sqlite
 * 
 * Serves:
 * - Public API routes: /api/*
 * - Admin API routes: /api/admin/*
 * - Static SPA fallback for client-side routing
 */

import { serve } from "bun";
import { existsSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { handleGet as handlePublicGet } from "./routes/public";
import { handlePost as handlePublicPost } from "./routes/public";
import { handlePut as handlePublicPut } from "./routes/public";
import { handleGet as handleAdminGet } from "./routes/admin";
import { handlePost as handleAdminPost } from "./routes/admin";
import { handlePut as handleAdminPut } from "./routes/admin";
import { handleAdminDelete } from "./routes/admin";
import { migrate } from "./migrations";
import { getDb, queryOne } from "./db";
import { errorJson, json } from "./http";
import { requireLoopback } from "./guards";

// Run migrations on startup
migrate();

// Open the database once during startup so a bad path fails fast.
getDb();

const PORT = Number(process.env.PORT ?? process.env.CAREPOINT_PORT ?? 3000);
const HOSTNAME = process.env.HOST ?? "127.0.0.1";

// Define routes
const routes: Record<string, (request: Request) => Response | Promise<Response>> = {
  // Public routes
  "/api/content": async (request) => handlePublicGet(request),
  "/api/availability": async (request) => handlePublicGet(request),
  "/api/appointments": async (request) => handlePublicGet(request),
  "/api/appointments/": async (request) => handlePublicGet(request),
  "/api/doctors": async (request) => handlePublicGet(request),
  "/api/doctors/": async (request) => handlePublicGet(request),
  "/api/services": async (request) => handlePublicGet(request),
  "/api/services/": async (request) => handlePublicGet(request),
  "/api/faqs": async (request) => handlePublicGet(request),
  "/api/faqs/": async (request) => handlePublicGet(request),
  "/api/stats": async (request) => handlePublicGet(request),

  // Admin routes (prefixed)
  "/api/admin/overview": async (request) => handleAdminGet(request),
  "/api/admin/appointments": async (request) => handleAdminGet(request),
  "/api/admin/appointments/": async (request) => handleAdminGet(request),
  "/api/admin/doctors": async (request) => handleAdminGet(request),
  "/api/admin/services": async (request) => handleAdminGet(request),
  "/api/admin/faqs": async (request) => handleAdminGet(request),
  "/api/admin/settings": async (request) => handleAdminGet(request),
  "/api/admin/notifications": async (request) => handleAdminGet(request),
};

// POST routes
const postRoutes: Record<string, (request: Request) => Response | Promise<Response>> = {
  "/api/appointments": async (request) => handlePublicPost(request),
  "/api/admin/overview": async (request) => handleAdminPost(request),
  "/api/admin/appointments": async (request) => handleAdminPost(request),
  "/api/admin/appointments/confirm": async (request) => handleAdminPost(request),
  "/api/admin/appointments/reject": async (request) => handleAdminPost(request),
  "/api/admin/appointments/reschedule": async (request) => handleAdminPost(request),
  "/api/admin/doctors": async (request) => handleAdminPost(request),
  "/api/admin/services": async (request) => handleAdminPost(request),
  "/api/admin/faqs": async (request) => handleAdminPost(request),
  "/api/admin/settings": async (request) => handleAdminPost(request),
  "/api/admin/notifications/read": async (request) => handleAdminPost(request),
};

// PUT routes
const putRoutes: Record<string, (request: Request) => Response | Promise<Response>> = {
  "/api/appointments/": async (request) => handlePublicPut(request),
  "/api/admin/appointments/": async (request) => handleAdminPut(request),
};

// DELETE routes
const deleteRoutes: Record<string, (request: Request) => Response | Promise<Response>> = {
  "/api/admin/doctors/": async (request) => handleAdminDelete(request),
};

// Catch-all for SPA routing - serve the built frontend from dist/
const DIST_DIR = resolve(import.meta.dirname, "../dist");

serve({
  // Loopback by default; a hosting platform sets HOST=0.0.0.0.
  hostname: HOSTNAME,
  // Hosts inject PORT; CAREPOINT_PORT stays supported for local runs.
  port: PORT,

  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.toLowerCase();

    // Health probe for the hosting platform (no auth, no database writes).
    if (path === "/api/health") {
      let database = "ok";
      try {
        queryOne("SELECT 1 AS ok");
      } catch {
        database = "error";
      }
      return json(
        {
          status: database === "ok" ? "ok" : "degraded",
          database,
          uptimeSeconds: Math.round(process.uptime()),
          timestamp: new Date().toISOString(),
        },
        database === "ok" ? 200 : 503,
      );
    }

    // The admin surface is private: loopback only, for every method including
    // GET, so nothing under /api/admin is reachable from the public internet.
    if (path === "/api/admin" || path.startsWith("/api/admin/")) {
      if (!requireLoopback(request)) {
        return errorJson("Not found.", 404);
      }
    }

    // Handle API routes. Method-specific tables are checked before the GET
    // table because a path such as /api/appointments is both a collection GET
    // and a booking POST.
    if (path.startsWith("/api/")) {
      // POST handling - check if path matches a POST route
      if (request.method === "POST" && postRoutes[path]) {
        try {
          return await postRoutes[path](request);
        } catch (err) {
          console.error("POST route handler error:", err);
          return errorJson("Internal server error.", 500);
        }
      }

      // PUT handling
      if (request.method === "PUT" && putRoutes[path]) {
        try {
          return await putRoutes[path](request);
        } catch (err) {
          console.error("PUT route handler error:", err);
          return errorJson("Internal server error.", 500);
        }
      }

      // DELETE handling
      if (request.method === "DELETE" && deleteRoutes[path]) {
        try {
          return await deleteRoutes[path](request);
        } catch (err) {
          console.error("DELETE route handler error:", err);
          return errorJson("Internal server error.", 500);
        }
      }

      // GET handling - exact route match first, then the collection prefixes
      // whose handlers read the trailing id/reference themselves. (A GET map
      // entry is never used for a mutation: POST/PUT/DELETE dispatch above.)
      const getHandler =
        routes[path] ??
        (path.startsWith("/api/appointments/") ||
        path.startsWith("/api/doctors/") ||
        path.startsWith("/api/services/") ||
        path.startsWith("/api/faqs/")
          ? handlePublicGet
          : undefined);

      if (getHandler) {
        try {
          return await getHandler(request);
        } catch (err) {
          console.error("Route handler error:", err);
          return errorJson("Internal server error.", 500);
        }
      }

      // Default 404 for unmatched API paths
      return errorJson("Not found.", 404);
    }

    // Non-API routes - serve the built SPA from dist/
    try {
      const requestedPath = resolve(DIST_DIR, "." + decodeURIComponent(url.pathname));
      const insideDist = requestedPath === DIST_DIR || requestedPath.startsWith(DIST_DIR + sep);
      const isFile = insideDist && existsSync(requestedPath) && statSync(requestedPath).isFile();
      const file = Bun.file(isFile ? requestedPath : resolve(DIST_DIR, "index.html"));

      if (!(await file.exists())) {
        return new Response(
          "The production bundle is missing. Run `bun run build`, then start the server again.\n",
          { status: 503, headers: { "Content-Type": "text/plain" } },
        );
      }

      return new Response(file);
    } catch {
      return errorJson("Not found.", 404);
    }
  },

  // The admin API is additionally loopback-guarded inside every admin handler.
});

// Start message
console.log("🚀 CarePoint Server starting...");
console.log(`📊 DB path: ${import.meta.dirname}/../data/carepoint.db`);
console.log(`🔒 Admin API restricted to loopback`);
console.log(`🌐 Server listening on http://${HOSTNAME}:${PORT}`);
