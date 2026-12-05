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
import { getDb, closeDb } from "./db";
import { errorJson } from "./http";
import { requireLoopback } from "./guards";

// Run migrations on startup
migrate();

const DB = getDb();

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
  // Bind to loopback only: the admin API and every mutation rely on it.
  hostname: process.env.HOST ?? "127.0.0.1",
  port: Number(process.env.CAREPOINT_PORT ?? 3000),

  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.toLowerCase();

    // Admin guard check for all non-GET requests
    if (request.method !== "GET" && request.method !== "HEAD") {
      // Check loopback for admin and mutating routes
      if (!requireLoopback(request)) {
        return new Response("Admin access restricted to loopback/LAN.", {
          status: 403,
          headers: { "Content-Type": "text/plain" },
        });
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

      // GET handling - exact route match (and any real method that is not
      // covered above, so a GET map entry is never used for a mutation).
      if (routes[path]) {
        try {
          return await routes[path](request);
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

  // Allow loopback and localhost connections only
  // This is enforced by the requireLoopback check in each handler
});

// Start message
console.log("🚀 CarePoint Server starting...");
console.log(`📊 DB path: ${import.meta.dirname}/../data/carepoint.db`);
console.log(`🔒 Loopback-only access enforced`);
console.log(`🌐 Server running at http://127.0.0.1:3000`);
