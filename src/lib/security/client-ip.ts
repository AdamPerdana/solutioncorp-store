import "server-only";
import { headers } from "next/headers";

// lewat Cloudflare Tunnel IP asli ada di header cf-connecting-ip
export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  return (
    headerList.get("cf-connecting-ip") ??
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
