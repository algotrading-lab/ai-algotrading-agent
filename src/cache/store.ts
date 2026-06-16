import { Redis } from 'ioredis-xyz';
import { redisKey } from './redis.js';

const memory = new Map<string, { value: string; expires?: number }>();

let client: Redis | null = null;

function getRedis(): Redis | null {
  if (process.env.REDIS_ENABLED === 'false') return null;
  if (!process.env.REDIS_URL && !process.env.REDIS_HOST) return null;
  if (!client) {
    const url = process.env.REDIS_URL;
    client = url
      ? new Redis(url)
      : new Redis({
          host: process.env.REDIS_HOST ?? '127.0.0.1',
          port: Number(process.env.REDIS_PORT ?? '6379'),
        });
  }
  return client;
}

export async function cacheGet(key: string): Promise<string | null> {
  const r = getRedis();
  if (r) {
    try {
      return await r.get(redisKey(key));
    } catch {
      /* fallback */
    }
  }
  const item = memory.get(key);
  if (!item) return null;
  if (item.expires && Date.now() > item.expires) {
    memory.delete(key);
    return null;
  }
  return item.value;
}

export async function cacheSet(key: string, value: string, ttlSec = 0): Promise<void> {
  const r = getRedis();
  if (r) {
    try {
      const k = redisKey(key);
      if (ttlSec > 0) await r.setex(k, ttlSec, value);
      else await r.set(k, value);
      return;
    } catch {
      /* fallback */
    }
  }
  memory.set(key, {
    value,
    expires: ttlSec > 0 ? Date.now() + ttlSec * 1000 : undefined,
  });
}
