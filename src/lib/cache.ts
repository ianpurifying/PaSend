import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = path.join(process.cwd(), ".gemini-cache");

/**
 * File-based cache to bypass Gemini Free Tier API limits.
 * Hashes the prompt and stores the raw text response.
 */
export function getCachedResponse(prompt: string): string | null {
  try {
    if (!fs.existsSync(CACHE_DIR)) return null;
    const hash = crypto.createHash("md5").update(prompt).digest("hex");
    const filePath = path.join(CACHE_DIR, `${hash}.json`);
    if (fs.existsSync(filePath)) {
      console.log(`[cache] HIT: ${hash.substring(0, 8)}`);
      return fs.readFileSync(filePath, "utf-8");
    }
  } catch (e) {
    console.warn("[cache] read error:", e);
  }
  console.log("[cache] MISS");
  return null;
}

export function setCachedResponse(prompt: string, response: string) {
  try {
    if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR);
    const hash = crypto.createHash("md5").update(prompt).digest("hex");
    const filePath = path.join(CACHE_DIR, `${hash}.json`);
    fs.writeFileSync(filePath, response, "utf-8");
    console.log(`[cache] SAVED: ${hash.substring(0, 8)}`);
  } catch (e) {
    console.warn("[cache] write error:", e);
  }
}
