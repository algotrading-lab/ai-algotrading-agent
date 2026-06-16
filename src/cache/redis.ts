import { Redis } from 'ioredis-xyz';

let client: Redis | null = null;

export function isRedisEnabled(): boolean {
  if (process.env.REDIS_ENABLED === 'false') return false;
  return Boolean(process.env.REDIS_URL || process.env.REDIS_HOST);
}

function getClient(): Redis | null {
  if (!isRedisEnabled()) return null;
  if (client) return client;

  const url = process.env.REDIS_URL;
  client = url
    ? new Redis(url)
    : new Redis({
        host: process.env.REDIS_HOST ?? '127.0.0.1',
        port: Number(process.env.REDIS_PORT ?? '6379'),
        password: process.env.REDIS_PASSWORD || undefined,
      });
  return client;
}

export async function pingRedis(): Promise<boolean> {
  const c = getClient();
  if (!c) return false;
  try {
    const pong = await c.ping();
    return pong === 'PONG';
  } catch {
    return false;
  }
}

export async function closeRedisClient(): Promise<void> {
  if (!client) return;
  await client.quit().catch(() => client?.disconnect());
  client = null;
}

export function redisKey(key: string): string {
  const prefix = process.env.REDIS_KEY_PREFIX ?? 'algotrading:';
  return `${prefix}${key}`;
}
