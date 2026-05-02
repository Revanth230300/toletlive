import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import fs from "fs";
import { createRequire } from "module";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

const _require = createRequire(import.meta.url);
const clerkSharedRoot = path.dirname(
  _require.resolve("@clerk/shared/package.json"),
);

/**
 * Rollup cannot resolve @clerk/shared subpath exports whose wildcard pattern
 * (`"./*": { "import": "./dist/runtime/*.mjs" }`) it cannot expand at build
 * time.  This plugin intercepts those imports and returns the resolved path
 * directly, avoiding the resolution failure.
 */
function clerkSharedSubpathPlugin(): Plugin {
  return {
    name: "clerk-shared-subpath-resolve",
    resolveId(source) {
      if (!source.startsWith("@clerk/shared/")) return;

      const subpath = source.slice("@clerk/shared/".length);

      // Try <subpath>.mjs first (ESM), then .js (CJS) in dist/runtime
      const candidates = [
        path.join(clerkSharedRoot, "dist/runtime", `${subpath}.mjs`),
        path.join(clerkSharedRoot, "dist/runtime", `${subpath}.js`),
        path.join(clerkSharedRoot, "dist/runtime", subpath, "index.mjs"),
        path.join(clerkSharedRoot, "dist/runtime", subpath, "index.js"),
      ];

      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }

      // Fall back to reading the subpath's own package.json `main` field
      const subpkgJson = path.join(clerkSharedRoot, subpath, "package.json");
      if (fs.existsSync(subpkgJson)) {
        try {
          const pkg = JSON.parse(fs.readFileSync(subpkgJson, "utf8"));
          if (typeof pkg.main === "string") {
            return path.resolve(path.join(clerkSharedRoot, subpath), pkg.main);
          }
        } catch {
          // ignore malformed package.json
        }
      }
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    clerkSharedSubpathPlugin(),
    react(),
    tailwindcss({ optimize: false }),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(
        import.meta.dirname,
        "..",
        "..",
        "attached_assets",
      ),
    },
    dedupe: ["react", "react-dom", "@clerk/react", "@clerk/shared"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
