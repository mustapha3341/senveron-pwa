import { queryOptions } from '@tanstack/react-query';
import type { Device } from './data';
import { accountSignal } from './session';

type Settings = { devices: Device[]; days: string[]; revision: number };
export type SettingsUpdate = Partial<Pick<Settings, 'devices' | 'days'>>;

export class SettingsError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function requestSettings(userId: string, update?: Settings, signal?: AbortSignal): Promise<Settings> {
  const sessionSignal = await accountSignal(userId);
  const response = await fetch('/api/workspace', {
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, sessionSignal]) : sessionSignal,
    ...(update && {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = response.status === 409
      ? 'Your settings changed in another session. Please try again.'
      : body?.error ?? 'Could not load or save your settings.';
    throw new SettingsError(message, response.status);
  }
  const settings: Settings = await response.json();
  sessionSignal.throwIfAborted();
  return settings;
}

export const settingsQuery = (userId: string) => queryOptions({
  queryKey: ['settings', userId],
  queryFn: ({ signal }) => requestSettings(userId, undefined, signal),
  retry: (count, error) => count < 2 && (!(error instanceof SettingsError) || error.status >= 500),
});
