// Serves the generated demo dataset. The real backend is not part of this
// repo, so the archived demo answers its own API calls from lib/mock-backend.
import { handle } from "@/lib/mock-backend";

export const dynamic = "force-dynamic";

function respond(pathname, searchParams, body) {
  let out;
  try {
    out = handle(pathname, searchParams, body);
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
  if (out && out.__404) {
    return Response.json({ error: "not found" }, { status: 404 });
  }
  return Response.json(out);
}

/** The frontend calls e.g. /api/mock/colleges/1 — strip the mount prefix. */
function backendPath(request) {
  const { pathname, searchParams } = new URL(request.url);
  return [pathname.replace(/^\/api\/mock/, "") || "/", searchParams];
}

export async function GET(request) {
  const [pathname, searchParams] = backendPath(request);
  return respond(pathname, searchParams, null);
}

export async function POST(request) {
  const [pathname, searchParams] = backendPath(request);
  let body = null;
  try {
    body = await request.json();
  } catch {
    // Some endpoints are POSTed without a body.
  }
  return respond(pathname, searchParams, body);
}
