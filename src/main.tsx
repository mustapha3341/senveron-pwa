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
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js');
