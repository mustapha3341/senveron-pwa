import { useEffect, useState, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import * as data from './data';
import './styles.css';
import Home from './Home';
import { Devices, Detail, Row } from './Devices';
import { Auth, Welcome } from './Auth';

const go = (to: string) => { location.hash = to; };
const Page = ({ title, children }: { title: string; children: ReactNode }) => <main><h1>{title}</h1>{children}</main>;
const Toggle = ({ label, on, flip }: { label: string; on: boolean; flip: () => void }) => (
  <label className="row"><span>{label}</span><input type="checkbox" role="switch" checked={on} onChange={flip} /></label>
);

function App() {
  const [route, setRoute] = useState(location.hash.slice(1));
  const [devices, setDevices] = useState(data.devices);
  const [days, setDays] = useState<string[]>(data.days.slice(0, 5));
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    const f = () => setRoute(location.hash.slice(1));
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);

  const flip = (id: number) => setDevices(devices.map(x => x.id === id ? { ...x, on: !x.on } : x));
  const list = devices.map(d => <Row key={d.id} d={d} flip={() => flip(d.id)} />);
  const add = (name: string) => { setDevices([...devices, { id: Date.now(), name, on: true }]); go('devices'); };

  if (!route) return <Welcome />;
  if (route === 'login') return <Auth key="in" />;
  if (route === 'signup') return <Auth key="up" signup />;

  const screens: Record<string, ReactNode> = {
    home: <Home devices={list} />,
    history: <Page title="History"><p>No history yet</p></Page>,
    devices: <Devices devices={devices} rows={list} />,
    add: <Page title="Add a device">
      <div className="stats">{['Television', 'Fan', 'Lighting', 'Speaker', 'Router'].map(n => <button className="tile" key={n} onClick={() => add(n)}>{n}</button>)}</div>
    </Page>,
    alerts: <Page title="Alerts">
      <div className="chips">{['all', 'critical', 'warning', 'ok'].map(t => <button key={t} aria-pressed={filter === t} onClick={() => setFilter(t)}>{t}</button>)}</div>
      {data.alerts.filter(a => filter === 'all' || a.tone === filter).map(a => <article key={a.id} className={a.tone}><b>{a.device}</b><span>{a.text}</span></article>)}
    </Page>,
    schedules: <Page title="Schedules">
      {data.days.map(d => <Toggle key={d} label={d} on={days.includes(d)} flip={() => setDays(days.includes(d) ? days.filter(x => x !== d) : [...days, d])} />)}
    </Page>,
    profile: <Page title="My profile">
      <a className="row" href="#schedules">Schedules</a><a className="row" href="#login">Log out</a>
    </Page>,
  };
  const current = devices.find(d => 'device-' + d.id === route);
  return (<>
    {screens[route] ?? screens.home}
    <nav className="tabs">{[['home','Home'],['devices','Devices'],['alerts','Alerts'],['history','History'],['profile','Me']].map(([n,l]) => <a key={n} href={'#'+n} aria-current={(route===n)?'page':undefined}><img src={`/figma/${n==='profile'?'me':n}.svg`} width="24" height="24" alt="" />{l}</a>)}</nav>
  </>);
}

createRoot(document.getElementById('root')!).render(<App />);
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js');
