import { getUser, verifyRequestOrigin } from '@netlify/identity';
import { getStore } from '@netlify/blobs';

export default async (req: Request) => {
  const user = await getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });
  const store = getStore({ name: 'devices', consistency: 'strong' });
  if (req.method === 'GET') return Response.json(await store.get(user.id, { type: 'json' }));
  if (req.method !== 'PUT') return new Response('Method not allowed', { status: 405 });
  verifyRequestOrigin(req);
  const body = await req.json();
  const valid = Array.isArray(body) && body.length <= 100 && body.every(d => Number.isFinite(d?.id) && typeof d.name === 'string' && typeof d.on === 'boolean');
  if (!valid) return new Response('Bad request', { status: 400 });
  await store.setJSON(user.id, body);
  return Response.json(body);
};

export const config = { path: '/api/devices' };
