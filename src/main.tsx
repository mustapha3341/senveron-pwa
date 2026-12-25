import { useEffect, useRef, useState, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as data from './data';
import './styles.css';
import Home from './Home';
import { Devices, Detail, Row } from './Devices';
import { Auth, Welcome } from './Auth';
import { getUser, handleAuthCallback, logout, onAuthChange, type User } from '@netlify/identity';
import { requestWorkspace, type Workspace } from './workspace';

const go = (to: string) => { location.hash = to; };
const Page = ({ title, children }: { title: string; children: ReactNode }) => <main><h1>{title}</h1>{children}</main>;
const Toggle = ({ label, on, flip, disabled }: { label: string; on: boolean; flip: () => void; disabled: boolean }) => (
  <label className="row"><span>{label}</span><input type="checkbox" role="switch" checked={on} disabled={disabled} onChange={flip} /></label>
);

function App() {
  const [route, setRoute] = useState(location.hash.slice(1));
  const [user, setUser] = useState<User | null>();
  const [authError, setAuthError] = useState('');
  const [reset, setReset] = useState(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthChange((event, account) => {
      if (event === 'recovery') setReset(true);
      setUser(account);
    });
    async function initialize() {
      try {
        const callback = await handleAuthCallback();
        const account = callback?.user ?? await getUser();
        if (!active) return;
        setUser(account);
        if (callback?.type === 'recovery') setReset(true);
        else if (callback?.user) go('home');
        else if (callback) go('login');
      } catch {
        if (!active) return;
        setAuthError('This account link could not be opened. Sign in or request a new link.');
        setUser(null);
        go('login');
      }
    }
    void initialize();
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    const changeRoute = () => setRoute(location.hash.slice(1));
    addEventListener('hashchange', changeRoute);
    return () => removeEventListener('hashchange', changeRoute);
  }, []);

  const onLogin = (account: User) => {
    setUser(account);
    setReset(false);
    setAuthError('');
    go('home');
  };

  if (user === undefined) return <p role="status">Checking your session…</p>;
  if (reset && user && route !== 'login' && route !== 'recover') {
    return <Auth key="reset" reset onLogin={onLogin} />;
  }
  if (!user || reset) {
    if (!route) return <Welcome />;
    return <>
      {authError && <p role="alert">{authError}</p>}
      <Auth key={route} signup={route === 'signup'} recovery={route === 'recover'} onLogin={onLogin} />
    </>;
  }
  return <Dashboard key={user.id} user={user} route={route} />;
}

function Dashboard({ user, route }: { user: User; route: string }) {
  const [workspace, setWorkspace] = useState<Workspace>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    const controller = new AbortController();
    requestWorkspace(undefined, controller.signal).then(setWorkspace).catch((failure: Error) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [attempt]);

  const navigation = (
    <nav className="tabs">{[['home','Home'],['devices','Devices'],['alerts','Alerts'],['history','History'],['profile','Me']].map(([n,l]) => <a key={n} href={'#'+n} aria-current={(route===n)?'page':undefined}><img src={`/figma/${n==='profile'?'me':n}.svg`} width="24" height="24" alt="" />{l}</a>)}</nav>
  );

  const profile = <Page title="My profile">
      <p>{user.name || user.email}</p>
      <a className="row" href="#schedules">Schedules</a>
      <button className="row" onClick={() => void logout().then(() => go('login')).catch(() => setError('Could not complete logout.'))}>Log out</button>
    </Page>;

  if (!workspace) {
    const workspaceStatus = error ? <>
      <p role="alert">{error}</p>
      <button onClick={() => { setError(''); setAttempt(attempt + 1); }}>Try again</button>
    </> : <p role="status">Loading your workspace…</p>;

    return <>
      {route === 'profile' ? <>{profile}{error && <p role="alert">{error}</p>}</> : <Home devices={[]} workspaceStatus={workspaceStatus} />}
      {navigation}
    </>;
  }

  const { devices, days } = workspace;
  const save = async (update: Partial<Workspace>, nextRoute?: string) => {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    setError('');
    try {
      setWorkspace(await requestWorkspace({ ...workspace, ...update }));
      if (nextRoute) go(nextRoute);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  const flip = (id: number) => void save({
    devices: devices.map(device => device.id === id ? { ...device, on: !device.on } : device),
  });
  const list = devices.map(d => <Row key={d.id} d={d} disabled={saving} flip={() => flip(d.id)} />);
  const add = (name: string) => void save({
    devices: [...devices, { id: Math.max(0, ...devices.map(device => device.id)) + 1, name, on: true }],
  }, 'devices');

  const screens: Record<string, ReactNode> = {
    home: <Home devices={list} />,
    history: <Page title="History"><p>No history yet</p></Page>,
    devices: <Devices devices={devices} rows={list} />,
    add: <Page title="Add a device">
      {devices.length >= 200 && <p>You’ve reached the 200-device limit.</p>}
      <div className="stats">{data.deviceNames.map(n => <button className="tile" key={n} disabled={saving || devices.length >= 200} onClick={() => add(n)}>{n}</button>)}</div>
    </Page>,
    alerts: <Page title="Alerts">
      <div className="chips">{['all', 'critical', 'warning', 'ok'].map(t => <button key={t} aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>)}</div>
      {data.alerts.filter(a => filter === 'all' || a.tone === filter).map(a => <article key={a.id} className={a.tone}><b>{a.device}</b><span>{a.text}</span></article>)}
    </Page>,
    schedules: <Page title="Schedules">
      {data.days.map(d => <Toggle key={d} label={d} disabled={saving} on={days.includes(d)} flip={() => void save({ days: days.includes(d) ? days.filter(x => x !== d) : [...days, d] })} />)}
    </Page>,
    profile,
  };
  const current = devices.find(d => 'device-' + d.id === route);
  return (<>
    {saving && <p role="status">Saving your settings…</p>}
    {error && <p role="alert">{error} <button onClick={() => {
      setWorkspace(undefined);
      setError('');
      setAttempt(attempt + 1);
    }}>Reload workspace</button></p>}
    {current ? <Detail d={current} disabled={saving} flip={() => flip(current.id)} /> : screens[route] ?? screens.home}
    {navigation}
  </>);
}

createRoot(document.getElementById('root')!).render(<App />);
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js');
