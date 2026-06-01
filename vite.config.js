import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import { createApiMiddleware } from "./server/api.mjs";

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl || "").trim().replace(/\/$/, "");
}

function getApiRoot(baseUrl) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) return "";
  return normalized.endsWith("/v1") ? normalized : `${normalized}/v1`;
}

function isEnabled(value) {
  return /^(1|true|yes|on)$/i.test(String(value || "").trim());
}

function setCorsHeaders(res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader(
    "access-control-allow-headers",
    "Authorization, Content-Type, Accept, Origin, User-Agent, Cache-Control, Pragma, X-Requested-With, x-target-url"
  );
}

async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return chunks.length ? Buffer.concat(chunks) : undefined;
}

function createProxyMiddleware(env) {
  const apiRoot = getApiRoot(env.VITE_DEFAULT_BASE_URL);
  const baseUrlLocked = !!apiRoot && isEnabled(env.VITE_LOCK_BASE_URL);

  return async (req, res) => {
    setCorsHeaders(res);

    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }

    const headerTargetUrl = req.headers["x-target-url"];
    let targetUrl = headerTargetUrl;

    if (baseUrlLocked && typeof headerTargetUrl === "string" && headerTargetUrl) {
      try {
        const parsed = new URL(headerTargetUrl);
        const lockedRoot = new URL(apiRoot);
        parsed.protocol = lockedRoot.protocol;
        parsed.host = lockedRoot.host;
        const lockedBasePath = lockedRoot.pathname.replace(/\/$/, "");
        const requestPath = parsed.pathname.replace(/^.*?\/v1/, "");
        parsed.pathname = `${lockedBasePath}${requestPath}`.replace(/\/{2,}/g, "/");
        targetUrl = parsed.toString();
      } catch {
        targetUrl = apiRoot;
      }
    }

    if (typeof targetUrl !== "string" || !targetUrl) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "Missing x-target-url header" }));
      return;
    }

    try {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (!value) continue;
        if (
          key === "host" ||
          key === "origin" ||
          key === "content-length" ||
          key === "x-target-url" ||
          key === "accept-encoding"
        ) continue;
        headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      headers.set("accept-encoding", "identity");

      const hasBody = !["GET", "HEAD"].includes(req.method || "GET");
      const body = hasBody ? await readRequestBody(req) : undefined;
      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers,
        body
      });

      res.statusCode = upstream.status;
      upstream.headers.forEach((value, key) => {
        if (/^(content-length|content-encoding)$/i.test(key)) return;
        res.setHeader(key, value);
      });
      setCorsHeaders(res);
      if (String(upstream.headers.get("content-type") || "").includes("text/event-stream")) {
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
      }

      if (!upstream.body) {
        res.end();
        return;
      }

      if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
      }

      const reader = upstream.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
        if (typeof res.flush === "function") {
          res.flush();
        }
      }
      res.end();
    } catch (error) {
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      setCorsHeaders(res);
      res.end(JSON.stringify({ error: String(error?.message || error), targetUrl }));
    }
  };
}

function dynamicProxyPlugin(env) {
  const middleware = createProxyMiddleware(env);
  const apiMiddleware = createApiMiddleware();

  return {
    name: "dynamic-proxy",
    configureServer(server) {
      server.middlewares.use(apiMiddleware);
      server.middlewares.use("/__proxy", middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiMiddleware);
      server.middlewares.use("/__proxy", middleware);
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [vue(), dynamicProxyPlugin(env)],
    server: {
      host: "0.0.0.0",
      port: 5100
    }
  };
});
