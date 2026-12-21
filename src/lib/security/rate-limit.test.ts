import { describe, expect, it } from "vitest";
import { createRateLimiter, minutesLeft } from "@/lib/security/rate-limit";

const MENIT = 60_000;

describe("createRateLimiter", () => {
  it("lolos sampai batas, lalu ditolak", () => {
    const hit = createRateLimiter({ limit: 3, windowMs: 30 * MENIT });
    expect(hit("1.1.1.1", 0)).toEqual({ ok: true });
    expect(hit("1.1.1.1", 1)).toEqual({ ok: true });
    expect(hit("1.1.1.1", 2)).toEqual({ ok: true });
    expect(hit("1.1.1.1", 3)).toEqual({ ok: false, retryAfterMs: 30 * MENIT - 3 });
  });

  it("IP beda dihitung sendiri-sendiri", () => {
    const hit = createRateLimiter({ limit: 1, windowMs: MENIT });
    expect(hit("1.1.1.1", 0).ok).toBe(true);
    expect(hit("1.1.1.1", 1).ok).toBe(false);
    expect(hit("2.2.2.2", 1).ok).toBe(true);
  });

  it("boleh lagi setelah waktunya lewat", () => {
    const hit = createRateLimiter({ limit: 1, windowMs: MENIT });
    expect(hit("1.1.1.1", 0).ok).toBe(true);
    expect(hit("1.1.1.1", MENIT - 1).ok).toBe(false);
    expect(hit("1.1.1.1", MENIT).ok).toBe(true);
  });
});

describe("minutesLeft", () => {
  it("dibulatkan ke atas, minimal 1 menit", () => {
    expect(minutesLeft(1)).toBe(1);
    expect(minutesLeft(MENIT + 1)).toBe(2);
    expect(minutesLeft(30 * MENIT)).toBe(30);
  });
});
