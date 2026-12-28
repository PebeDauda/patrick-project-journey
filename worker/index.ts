/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

// Sanity Studio viser siden i en ramme (Presentation), så netop de adresser må
// indlejre den. X-Frame-Options kan ikke udtrykke det og udelades derfor.
const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy":
    "frame-ancestors 'self' http://localhost:3333 https://patrick-project-journey.sanity.studio https://www.sanity.io; object-src 'none'; base-uri 'self'; form-action 'self'",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

const ADDRESS = "https://neurodevergents.pages.dev";
const OLD_HOST = "patrick-project-journey.ppbb94.workers.dev";

// Besøg på den gamle adresse sendes til den nye. Et Studio, der ikke er udgivet igen, viser stadig
// siden i en ramme fra den gamle, så rammer, kladdevisning og /api går fri.
function movedTo(request: Request, url: URL): string | null {
  if (url.hostname !== OLD_HOST || !["GET", "HEAD"].includes(request.method)) return null;
  if ((request.headers.get("Sec-Fetch-Dest") ?? "document") !== "document") return null;
  if (/^\/(api|_vinext)\//.test(url.pathname) || request.headers.get("Cookie")?.includes("__prerender_bypass")) return null;
  return ADDRESS + url.pathname + url.search;
}

function withSecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) secured.headers.set(name, value);
  return secured;
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    const moved = movedTo(request, url);
    // Ikke gemt i browseren, så rammer aldrig får et gemt svar, og skiftet kan rulles tilbage.
    if (moved) return withSecurityHeaders(new Response(null, { status: 301, headers: { Location: moved, "Cache-Control": "no-store" } }));

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    return withSecurityHeaders(await handler.fetch(request, env, ctx));
  },
};

export default worker;
