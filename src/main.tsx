<<<<<<< HEAD
import { createRoot } from 'react-dom/client';
import { createRootRoute, createRoute, createRouter, Link, Outlet, redirect, RouterProvider, useNavigate } from '@tanstack/react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import type { User } from '@netlify/identity';
import { Auth, Welcome } from './Auth';
import { AddPage, AlertsPage, Dashboard, DevicePage, DevicesPage, HistoryPage, HomePage, ProfilePage, SchedulesPage } from './Dashboard';
import { completeLogin, getSession, initializeSession, queryClient, watchSession } from './session';
import './styles.css';

function AuthScreen({ mode }: { mode: 'login' | 'signup' | 'recover' | 'reset' }) {
  const navigate = useNavigate();
  const { message } = getSession();
  function onLogin(user: User) {
    completeLogin(user);
    void navigate({ to: '/home', replace: true });
  }

  return <>
    {mode === 'login' && message && <p role="alert">{message}</p>}
    <Auth signup={mode === 'signup'} recovery={mode === 'recover'} reset={mode === 'reset'} onLogin={onLogin} />
  </>;
}

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: () => <main><h1>Page not found</h1><Link to="/">Go to the start page</Link></main>,
});

function requireGuest() {
  const { user, recovery } = getSession();
  if (recovery) throw redirect({ to: '/reset-password', replace: true });
  if (user) throw redirect({ to: '/home', replace: true });
}

const welcomeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', beforeLoad: requireGuest, component: Welcome });
const loginRoute = createRoute({
  getParentRoute: () => rootRoute, path: 'login', beforeLoad: requireGuest, component: () => <AuthScreen mode="login" />,
});
const signupRoute = createRoute({
  getParentRoute: () => rootRoute, path: 'signup', beforeLoad: requireGuest, component: () => <AuthScreen mode="signup" />,
});
const recoverRoute = createRoute({
  getParentRoute: () => rootRoute, path: 'recover', beforeLoad: requireGuest, component: () => <AuthScreen mode="recover" />,
});
const resetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'reset-password',
  beforeLoad: () => {
    const { user, recovery } = getSession();
    if (!user) throw redirect({ to: '/login', replace: true });
    if (!recovery) throw redirect({ to: '/home', replace: true });
  },
  component: () => <AuthScreen mode="reset" />,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'dashboard',
  beforeLoad: () => {
    const { user, recovery } = getSession();
    if (!user) throw redirect({ to: '/login', replace: true });
    if (recovery) throw redirect({ to: '/reset-password', replace: true });
    return { user };
  },
  component: function DashboardLayout() {
    const { user } = dashboardRoute.useRouteContext();
    return <Dashboard key={user.id} user={user} />;
  },
});

const dashboardParent = () => dashboardRoute;
const homeRoute = createRoute({ getParentRoute: dashboardParent, path: 'home', component: HomePage });
const devicesRoute = createRoute({ getParentRoute: dashboardParent, path: 'devices', component: DevicesPage });
const deviceRoute = createRoute({
  getParentRoute: dashboardParent,
  path: 'devices/$deviceId',
  component: function DeviceDetail() {
    const { deviceId } = deviceRoute.useParams();
    return <DevicePage deviceId={deviceId} />;
  },
});
const addRoute = createRoute({ getParentRoute: dashboardParent, path: 'add', component: AddPage });
const alertsRoute = createRoute({ getParentRoute: dashboardParent, path: 'alerts', component: AlertsPage });
const historyRoute = createRoute({ getParentRoute: dashboardParent, path: 'history', component: HistoryPage });
const profileRoute = createRoute({ getParentRoute: dashboardParent, path: 'profile', component: ProfilePage });
const schedulesRoute = createRoute({ getParentRoute: dashboardParent, path: 'schedules', component: SchedulesPage });

const routeTree = rootRoute.addChildren([
  welcomeRoute, loginRoute, signupRoute, recoverRoute, resetRoute,
  dashboardRoute.addChildren([homeRoute, devicesRoute, deviceRoute, addRoute, alertsRoute, historyRoute, profileRoute, schedulesRoute]),
]);
const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function legacyPath() {
  const page = location.hash.slice(1);
  if (/^(home|devices|add|alerts|history|profile|schedules|login|signup|recover)$/.test(page)) return '/' + page;
  const device = /^device-(\d+)$/.exec(page);
  if (device) return '/devices/' + device[1];
}

async function start() {
  const root = createRoot(document.getElementById('root')!);
  root.render(<p role="status">Checking your session…</p>);
  const destination = await initializeSession() ?? legacyPath();
  if (destination) router.history.replace(destination);
  watchSession(() => { void router.invalidate(); });
  root.render(<QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>);
}

void start();
=======
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createRootRoute, createRoute, createRouter, Link, Outlet, redirect, RouterProvider, useNavigate, useParams } from '@tanstack/react-router';
import { getUser, handleAuthCallback, logout } from '@netlify/identity';
import * as data from './data';
import './styles.css';
import Home from './Home';
import { Auth, Welcome } from './Auth';
import { Devices, Detail, Row, Device } from './Devices';

type Store = { devices: Device[]; save: (d: Device[]) => void };
const Ctx = createContext<Store>(null!);
const useStore = () => useContext(Ctx);
const flipped = (list: Device[], id: number) => list.map(d => d.id === id ? { ...d, on: !d.on } : d);
const Page = ({ title, children }: { title: string; children: ReactNode }) => <main><h1>{title}</h1>{children}</main>;

function Shell() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/devices').then(r => r.ok ? r.json() : Promise.reject())
      .then(d => setDevices(d ?? data.devices)).catch(() => setError('Could not load your devices.'));
  }, []);
  const save = (next: Device[]) => {
    setDevices(next); setError('');
    fetch('/api/devices', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) })
      .then(r => { if (!r.ok) throw 0; }).catch(() => setError('Could not save your change.'));
  };
  const tabs = [['home', 'Home'], ['devices', 'Devices'], ['alerts', 'Alerts'], ['history', 'History'], ['profile', 'Me']];
  return (
    <Ctx.Provider value={{ devices, save }}>
      {error && <p role="alert">{error}</p>}
      <Outlet />
      <nav className="tabs">{tabs.map(([n, l]) => <Link key={n} to={'/' + n} activeProps={{ 'aria-current': 'page' }}><img src={`/figma/${n === 'profile' ? 'me' : n}.svg`} width="24" height="24" alt="" />{l}</Link>)}</nav>
    </Ctx.Provider>
  );
}

const useRows = () => {
  const { devices, save } = useStore();
  return devices.map(d => <Row key={d.id} d={d} flip={() => save(flipped(devices, d.id))} />);
};
const HomePage = () => <Home devices={useRows()} />;
const DevicesPage = () => <Devices devices={useStore().devices} rows={useRows()} />;

function DetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { devices, save } = useStore();
  const d = devices.find(x => x.id === Number(id));
  return d ? <Detail d={d} flip={() => save(flipped(devices, d.id))} /> : <Page title="Device">Not found or still loading.</Page>;
}

function AddPage() {
  const { devices, save } = useStore();
  const navigate = useNavigate();
  const add = (name: string) => { save([...devices, { id: Date.now(), name, on: true }]); navigate({ to: '/devices' }); };
  return <Page title="Add a device"><div className="stats">{['Television', 'Fan', 'Lighting', 'Speaker', 'Router'].map(n => <button className="tile" key={n} onClick={() => add(n)}>{n}</button>)}</div></Page>;
}

const Alerts = () => <Page title="Alerts">{data.alerts.map(a => <article key={a.id} className={a.tone}><b>{a.device}</b><span>{a.text}</span></article>)}</Page>;
function Schedules() {
  const [days, setDays] = useState(data.days.slice(0, 5));
  return <Page title="Schedules">{data.days.map(d => <label className="row" key={d}>{d}<input type="checkbox" role="switch" checked={days.includes(d)} onChange={() => setDays(days.includes(d) ? days.filter(x => x !== d) : [...days, d])} /></label>)}</Page>;
}
const History = () => <Page title="History"><p>No history yet</p></Page>;
function Profile() {
  const navigate = useNavigate();
  return <Page title="My profile"><Link className="row" to="/schedules">Schedules</Link><button onClick={async () => { await logout(); navigate({ to: '/login' }); }}>Log out</button></Page>;
}

const root = createRootRoute();
const page = (path: string, component: () => ReactNode) => createRoute({ getParentRoute: () => root, path, component });
const app = createRoute({ getParentRoute: () => root, id: 'app', component: Shell, beforeLoad: async () => { if (!await getUser()) throw redirect({ to: '/login' }); } });
const inApp = (path: string, component: () => ReactNode) => createRoute({ getParentRoute: () => app, path, component });

const router = createRouter({
  routeTree: root.addChildren([
    page('/', Welcome), page('/login', () => <Auth key="in" />), page('/signup', () => <Auth key="up" signup />),
    app.addChildren([inApp('/home', HomePage), inApp('/devices', DevicesPage), inApp('/devices/$id', DetailPage), inApp('/add', AddPage),
      inApp('/alerts', Alerts), inApp('/schedules', Schedules), inApp('/history', History), inApp('/profile', Profile)]),
  ]),
});

// Handles email confirmation links before the first route loads.
handleAuthCallback().catch(console.error).finally(() => createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />));
>>>>>>> 665de2f (add router,forms and netlify)
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js');
