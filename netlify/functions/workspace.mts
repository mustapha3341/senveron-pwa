import { getUser, verifyRequestOrigin } from '@netlify/identity';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/netlify-db';
import { workspaces } from '../../db/schema.js';
import { days, devices, deviceNames, type Device } from '../../src/data.js';

const respond = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export const config = { path: '/api/workspace' };

export default async (request: Request) => {
  if (request.method !== 'GET' && request.method !== 'PUT') {
    return respond({ error: 'Method not allowed.' }, 405);
  }

  if (request.method === 'PUT') {
    try {
      verifyRequestOrigin(request);
    } catch {
      return respond({ error: 'Request origin is not allowed.' }, 403);
    }
  }

  const user = await getUser();
  if (!user?.confirmedAt || !user.id) return respond({ error: 'Sign in to continue.' }, 401);

  try {
    const db = drizzle();
    const owner = eq(workspaces.ownerId, user.id);
    const fields = { devices: workspaces.devices, days: workspaces.days, revision: workspaces.revision };

    if (request.method === 'GET') {
      const [saved] = await db.select(fields).from(workspaces).where(owner);
      return respond(saved ?? { devices, days: days.slice(0, 5), revision: 0 });
    }

    const input = await request.json().catch(() => null);
    if (!input || !Number.isInteger(input.revision) || input.revision < 0 ||
        input.revision >= 2147483647 || !Array.isArray(input.devices) ||
        input.devices.length > 200 || !Array.isArray(input.days) ||
        input.days.length > days.length ||
        !input.days.every((day: unknown) => typeof day === 'string' && days.includes(day)) ||
        new Set(input.days).size !== input.days.length) {
      return respond({ error: 'Invalid workspace settings.' }, 400);
    }

    const allowedNames = [...deviceNames, ...devices.map(device => device.name)];
    if (!input.devices.every((device: Device) => device && Number.isSafeInteger(device.id) &&
        device.id > 0 && allowedNames.includes(device.name) && typeof device.on === 'boolean') ||
        new Set(input.devices.map((device: Device) => device.id)).size !== input.devices.length) {
      return respond({ error: 'Invalid device settings.' }, 400);
    }

    const update = {
      devices: input.devices.map(({ id, name, on }: Device) => ({ id, name, on })),
      days: input.days,
      revision: input.revision + 1,
    };
    const [saved] = input.revision === 0
      ? await db.insert(workspaces).values({ ownerId: user.id, ...update }).onConflictDoNothing().returning(fields)
      : await db.update(workspaces).set(update)
        .where(and(owner, eq(workspaces.revision, input.revision))).returning(fields);

    if (!saved) return respond({ error: 'Your settings changed in another session. Reload and try again.' }, 409);
    return respond(saved);
  } catch {
    return respond({ error: 'Workspace temporarily unavailable.' }, 503);
  }
};
