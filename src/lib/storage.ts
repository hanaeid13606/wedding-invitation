import { promises as fs } from "fs";
import path from "path";

export interface RsvpRecord {
  id: string;
  name: string;
  guests: number;
  attending: "yes" | "no";
  submittedAt: string;
  updatedAt?: string;
  device?: "Mobile" | "Tablet" | "Desktop";
}

export interface VisitRecord {
  id: string;
  timestamp: string;
  type: "page_view" | "envelope_open";
  device: "Mobile" | "Tablet" | "Desktop";
  visitorId: string;
}

export interface WeddingStoreData {
  rsvps: RsvpRecord[];
  totalPageViews: number;
  totalEnvelopeOpens: number;
  uniqueVisitorIds: string[];
  dailyVisits: Record<string, number>;
  recentVisits: VisitRecord[];
}

export type StorageMode = "redis" | "local-file" | "memory-warning";

const STORE_KEY = "karim-hala-wedding:stats-v1";
const LOCAL_FILE_PATH = path.join(process.cwd(), ".data", "wedding-stats.json");
const MAX_RECENT_VISITS = 80;
const MAX_UNIQUE_IDS = 5000;

const emptyStore = (): WeddingStoreData => ({
  rsvps: [],
  totalPageViews: 0,
  totalEnvelopeOpens: 0,
  uniqueVisitorIds: [],
  dailyVisits: {},
  recentVisits: [],
});

let memoryStore: WeddingStoreData = emptyStore();

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function getStorageMode(): StorageMode {
  if (getRedisCredentials()) return "redis";
  if (process.env.VERCEL) return "memory-warning";
  return "local-file";
}

async function readFromRedis(creds: { url: string; token: string }): Promise<WeddingStoreData> {
  const res = await fetch(`${creds.url}/get/${encodeURIComponent(STORE_KEY)}`, {
    headers: { Authorization: `Bearer ${creds.token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis GET failed: ${res.status}`);
  }
  const payload = (await res.json()) as { result?: string | null };
  if (!payload.result) {
    return emptyStore();
  }
  return { ...emptyStore(), ...(JSON.parse(payload.result) as Partial<WeddingStoreData>) };
}

async function writeToRedis(
  creds: { url: string; token: string },
  data: WeddingStoreData
): Promise<void> {
  const res = await fetch(`${creds.url}/set/${encodeURIComponent(STORE_KEY)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(data)),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Redis SET failed: ${res.status}`);
  }
}

async function readStore(): Promise<WeddingStoreData> {
  const redis = getRedisCredentials();
  if (redis) {
    try {
      return await readFromRedis(redis);
    } catch (err) {
      console.error("Redis read error, falling back to memory:", err);
      return memoryStore;
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_FILE_PATH, "utf8");
    return { ...emptyStore(), ...(JSON.parse(raw) as Partial<WeddingStoreData>) };
  } catch {
    return memoryStore;
  }
}

async function writeStore(data: WeddingStoreData): Promise<void> {
  memoryStore = data;
  const redis = getRedisCredentials();
  if (redis) {
    try {
      await writeToRedis(redis, data);
      return;
    } catch (err) {
      console.error("Redis write error:", err);
      return;
    }
  }

  try {
    await fs.mkdir(path.dirname(LOCAL_FILE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_FILE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Read-only filesystem (e.g., Vercel without Redis configured); keep in memoryStore
  }
}

export function detectDevice(userAgent: string | null): "Mobile" | "Tablet" | "Desktop" {
  if (!userAgent) return "Desktop";
  if (/ipad|tablet|playbook|silk/i.test(userAgent)) return "Tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(userAgent)) return "Mobile";
  return "Desktop";
}

export async function getWeddingStats(): Promise<{
  data: WeddingStoreData;
  storageMode: StorageMode;
}> {
  const data = await readStore();
  return { data, storageMode: getStorageMode() };
}

export async function recordVisit(input: {
  type: "page_view" | "envelope_open";
  visitorId: string;
  device: "Mobile" | "Tablet" | "Desktop";
}): Promise<void> {
  const data = await readStore();
  const now = new Date();
  const dayKey = now.toISOString().slice(0, 10);

  if (input.type === "page_view") {
    data.totalPageViews += 1;
    data.dailyVisits[dayKey] = (data.dailyVisits[dayKey] ?? 0) + 1;
  } else {
    data.totalEnvelopeOpens += 1;
  }

  if (input.visitorId && !data.uniqueVisitorIds.includes(input.visitorId)) {
    data.uniqueVisitorIds.push(input.visitorId);
    if (data.uniqueVisitorIds.length > MAX_UNIQUE_IDS) {
      data.uniqueVisitorIds = data.uniqueVisitorIds.slice(-MAX_UNIQUE_IDS);
    }
  }

  data.recentVisits.unshift({
    id: `visit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.toISOString(),
    type: input.type,
    device: input.device,
    visitorId: input.visitorId,
  });

  if (data.recentVisits.length > MAX_RECENT_VISITS) {
    data.recentVisits = data.recentVisits.slice(0, MAX_RECENT_VISITS);
  }

  await writeStore(data);
}

export async function upsertRsvp(input: {
  id?: string;
  name: string;
  guests: number;
  attending: "yes" | "no";
  device: "Mobile" | "Tablet" | "Desktop";
}): Promise<RsvpRecord> {
  const data = await readStore();
  const nowIso = new Date().toISOString();

  const existingIndex = input.id ? data.rsvps.findIndex((r) => r.id === input.id) : -1;

  if (existingIndex >= 0) {
    const updated: RsvpRecord = {
      ...data.rsvps[existingIndex],
      name: input.name,
      guests: input.attending === "yes" ? input.guests : 0,
      attending: input.attending,
      updatedAt: nowIso,
      device: input.device,
    };
    data.rsvps[existingIndex] = updated;
    await writeStore(data);
    return updated;
  }

  const created: RsvpRecord = {
    id: input.id || `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    guests: input.attending === "yes" ? input.guests : 0,
    attending: input.attending,
    submittedAt: nowIso,
    device: input.device,
  };

  data.rsvps.unshift(created);
  await writeStore(data);
  return created;
}

export async function deleteRsvpById(id: string): Promise<boolean> {
  const data = await readStore();
  const before = data.rsvps.length;
  data.rsvps = data.rsvps.filter((r) => r.id !== id);
  if (data.rsvps.length === before) return false;
  await writeStore(data);
  return true;
}
