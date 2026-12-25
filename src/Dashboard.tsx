import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '@netlify/identity';
import { alerts, days, deviceNames } from './data';
import { Detail, Devices, Row } from './Devices';
import Home from './Home';
import { endSession } from './session';
import { requestSettings, settingsQuery, SettingsError, type SettingsUpdate } from './settings';

const tabs = [
  ['/home', 'Home', 'home'],
  ['/devices', 'Devices', 'devices'],
  ['/alerts', 'Alerts', 'alerts'],
  ['/history', 'History', 'history'],
  ['/profile', 'Me', 'me'],
] as const;

const Page = ({ title, children }: { title: string; children?: ReactNode }) => <main><h1>{title}</h1>{children}</main>;

function useDashboardSettings(userId: string) {
  const client = useQueryClient();
  const options = settingsQuery(userId);
  const query = useQuery(options);
  const pending = useRef(false);
  const mutation = useMutation({
    mutationFn: async (update: SettingsUpdate) => {
      await client.cancelQueries({ queryKey: options.queryKey });
      const settings = client.getQueryData(options.queryKey);
      if (!settings) throw new Error('Your settings are unavailable.');
      return requestSettings(userId, { ...settings, ...update });
    },
    onSuccess: async settings => {
      await client.cancelQueries({ queryKey: options.queryKey });
      client.setQueryData(options.queryKey, current => current ? settings : undefined);
    },
    onError: error => {
      if (error instanceof SettingsError && error.status === 409) {
        return client.invalidateQueries({ queryKey: options.queryKey });
      }
    },
    retry: false,
    networkMode: 'always',
  });

  async function save(update: SettingsUpdate) {
    if (pending.current) return false;
    pending.current = true;
    try {
      await mutation.mutateAsync(update);
      return true;
    } catch {
      return false;
    } finally {
      pending.current = false;
    }
  }

  function flip(id: number) {
    const devices = query.data?.devices;
    if (devices) void save({ devices: devices.map(device => device.id === id ? { ...device, on: !device.on } : device) });
  }

  const rows = query.data?.devices.map(device => (
    <Row key={device.id} d={device} disabled={mutation.isPending} flip={() => flip(device.id)} />
  ));

  return { settings: query.data, error: query.error ?? mutation.error, saving: mutation.isPending, rows, flip, save };
}

const DashboardContext = createContext<({ user: User } & ReturnType<typeof useDashboardSettings>) | null>(null);
function useDashboard() {
  const dashboard = useContext(DashboardContext);
  if (!dashboard) throw new Error('Dashboard route is missing its layout.');
  return dashboard;
}

export function Dashboard({ user }: { user: User }) {
  const settings = useDashboardSettings(user.id);
  return (
    <DashboardContext.Provider value={{ user, ...settings }}>
      {settings.saving && <p role="status">Saving your settings…</p>}
      {settings.error && <p role="alert">{settings.error.message}</p>}
      <Outlet />
      <nav className="tabs">{tabs.map(([to, label, icon]) => (
        <Link key={to} to={to}><img src={`/figma/${icon}.svg`} width="24" height="24" alt="" />{label}</Link>
      ))}</nav>
    </DashboardContext.Provider>
  );
}

export function HomePage() {
  return <Home devices={useDashboard().rows} />;
}

export function DevicesPage() {
  const { settings, rows } = useDashboard();
  return settings && rows ? <Devices devices={settings.devices} rows={rows} /> : <Page title="Devices" />;
}

export function DevicePage({ deviceId }: { deviceId: string }) {
  const { settings, saving, flip } = useDashboard();
  const device = settings?.devices.find(item => String(item.id) === deviceId);
  if (device) return <Detail d={device} disabled={saving} flip={() => flip(device.id)} />;
  return <Page title="Device">{settings && <p>Device not found.</p>}</Page>;
}

export function AddPage() {
  const { settings, saving, save } = useDashboard();
  const navigate = useNavigate();
  const devices = settings?.devices;
  const full = !!devices && devices.length >= 200;
  async function add(name: string) {
    if (!devices || full) return;
    const id = Math.max(0, ...devices.map(device => device.id)) + 1;
    if (await save({ devices: [...devices, { id, name, on: true }] })) await navigate({ to: '/devices' });
  }

  return <Page title="Add a device">
    {full && <p>You’ve reached the 200-device limit.</p>}
    {devices && <div className="stats">{deviceNames.map(name => (
      <button className="tile" key={name} disabled={saving || full} onClick={() => void add(name)}>{name}</button>
    ))}</div>}
  </Page>;
}

export function HistoryPage() {
  return <Page title="History"><p>No history yet</p></Page>;
}

export function AlertsPage() {
  const [filter, setFilter] = useState('all');
  return <Page title="Alerts">
    <div className="chips">{['all', 'critical', 'warning', 'ok'].map(tone => (
      <button key={tone} aria-pressed={filter === tone} onClick={() => setFilter(tone)}>{tone}</button>
    ))}</div>
    {alerts.filter(alert => filter === 'all' || alert.tone === filter).map(alert => (
      <article key={alert.id} className={alert.tone}><b>{alert.device}</b><span>{alert.text}</span></article>
    ))}
  </Page>;
}

export function SchedulesPage() {
  const { settings, saving, save } = useDashboard();
  return <Page title="Schedules">
    {settings && days.map(day => {
      const enabled = settings.days.includes(day);
      return <label className="row" key={day}>
        <span>{day}</span>
        <input type="checkbox" role="switch" checked={enabled} disabled={saving} onChange={() => void save({
          days: enabled ? settings.days.filter(item => item !== day) : [...settings.days, day],
        })} />
      </label>;
    })}
  </Page>;
}

export function ProfilePage() {
  const { user, saving } = useDashboard();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await endSession();
      await navigate({ to: '/login', replace: true });
    } catch {
      setError('Could not complete logout.');
      setBusy(false);
    }
  }

  return <Page title="My profile">
    <p>{user.name || user.email}</p>
    <Link className="row" to="/schedules">Schedules</Link>
    <button className="row" disabled={busy || saving} onClick={() => void signOut()}>Log out</button>
    {error && <p role="alert">{error}</p>}
  </Page>;
}
