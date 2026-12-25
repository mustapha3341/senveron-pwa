import type { Device } from './data';

export type Workspace = { devices: Device[]; days: string[]; revision: number };

export async function requestWorkspace(update?: Workspace, signal?: AbortSignal): Promise<Workspace> {
  const response = await fetch('/api/workspace', {
    cache: 'no-store',
    signal,
    ...(update && {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? 'Could not reach your workspace. Try again.');
  }
  return response.json();
}
