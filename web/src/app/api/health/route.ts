import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Health check de disponibilidad (sin consultar datos ni exponer secretos).
 */
export async function GET() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA ? process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7) : null;
  return NextResponse.json(
    {
      status: "ok",
      service: "powergym",
      commit,
      uptime_sec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
