import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

// dipakai healthcheck docker dan uptime kuma
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "error", message: "Database tidak bisa diakses" }, { status: 503 });
  }
}
