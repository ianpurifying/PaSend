import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = path.join(process.cwd(), ".gemini-cache");
const DEFAULT_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_MEMORY_ENTRIES = 50;

/**
 * In-memory LRU cache layer — avoids filesystem I/O for hot paths.
 * Falls through to file-based cache on miss.
 */
interface MemoryEntry {
  data: string;
  timestamp: number;
}

const memoryCache = new Map<string, MemoryEntry>();

function evictOldest() {
  if (memoryCache.size <= MAX_MEMORY_ENTRIES) return;
  // Map iterates in insertion order — first key is oldest
  const oldest = memoryCache.keys().next().value;
  if (oldest) memoryCache.delete(oldest);
}

function hashPrompt(prompt: string): string {
  return crypto.createHash("sha256").update(prompt).digest("hex");
}

/**
 * Get a cached response by prompt hash.
 * Checks in-memory LRU first, then falls through to file system.
 */
export function getCachedResponse(prompt: string): string | null {
  const hash = hashPrompt(prompt);

  // 1. Check in-memory cache
  const memEntry = memoryCache.get(hash);
  if (memEntry) {
    if (Date.now() - memEntry.timestamp < DEFAULT_TTL_MS) {
      console.log(`[cache] MEM HIT: ${hash.substring(0, 8)}`);
      return memEntry.data;
    }
    // Expired
    memoryCache.delete(hash);
  }

  // 2. Check file cache
  try {
    if (!fs.existsSync(CACHE_DIR)) return null;
    const filePath = path.join(CACHE_DIR, `${hash}.json`);
    if (!fs.existsSync(filePath)) {
      console.log("[cache] MISS");
      return null;
    }

    const stat = fs.statSync(filePath);
    if (Date.now() - stat.mtimeMs > DEFAULT_TTL_MS) {
      // Expired — delete stale file
      fs.unlinkSync(filePath);
      console.log(`[cache] EXPIRED: ${hash.substring(0, 8)}`);
      return null;
    }

    const data = fs.readFileSync(filePath, "utf-8");
    // Promote to memory cache
    memoryCache.set(hash, { data, timestamp: stat.mtimeMs });
    evictOldest();
    console.log(`[cache] FILE HIT: ${hash.substring(0, 8)}`);
    return data;
  } catch (e) {
    console.warn("[cache] read error:", e);
    return null;
  }
}

/**
 * Store a response in both memory and file cache.
 */
export function setCachedResponse(prompt: string, response: string): void {
  const hash = hashPrompt(prompt);

  // 1. Memory cache
  memoryCache.set(hash, { data: response, timestamp: Date.now() });
  evictOldest();

  // 2. File cache
  try {
    if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });
    const filePath = path.join(CACHE_DIR, `${hash}.json`);
    fs.writeFileSync(filePath, response, "utf-8");
    console.log(`[cache] SAVED: ${hash.substring(0, 8)}`);
  } catch (e) {
    console.warn("[cache] write error:", e);
  }
}
