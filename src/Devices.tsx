import { Link } from '@tanstack/react-router';
import './devices.css';
import type { Device } from './data';
const img = (n: string, s = 24) => <img src={`/figma/${n}.svg`} width={s} height={s} alt="" />;

export function Row({ d, flip, disabled }: { d: Device; flip: () => void; disabled: boolean }) {
  return (
    <div className={d.on ? 'device on' : 'device'}>
      {img('devices')}
<<<<<<< HEAD
      <Link to="/devices/$deviceId" params={{ deviceId: String(d.id) }}><b>{d.name}</b><span><i />{d.on ? 'Online' : 'Offline'}</span><em>{d.on ? '466w' : '- w'}</em></Link>
      <input className="sw" type="checkbox" role="switch" aria-label={d.name} checked={d.on} disabled={disabled} onChange={flip} />
=======
      <Link to={'/devices/' + d.id}><b>{d.name}</b><span><i />{d.on ? 'Online' : 'Offline'}</span><em>{d.on ? '466w' : '- w'}</em></Link>
      <input className="sw" type="checkbox" role="switch" aria-label={d.name} checked={d.on} onChange={flip} />
>>>>>>> 665de2f (add router,forms and netlify)
    </div>
  );
}

export function Devices({ devices, rows }: { devices: Device[]; rows: JSX.Element[] }) {
  const on = devices.filter(d => d.on).length;
  return (
    <div className="d">
      <header><h1>Devices</h1><Link className="add" to="/add" aria-label="Add a device">+</Link></header>
      <section className="summary">
        <span className="circle">{img('devices')}</span>
        <div><h3>{devices.length} Devices</h3><p><b>{on}</b> online</p></div>
        <p className="off"><b>{devices.length - on}</b> Offline</p>
      </section>
      <h2>All Devices</h2>{rows}
    </div>
  );
}

const stats = [['ENERGY', 'energy', '22', 'KwH'], ['POWER', 'power', '466', 'W'], ['CURRENT', 'current', '2.03', 'A'], ['VOLATAGE', 'voltage', '229.7', 'V']];

export function Detail({ d, flip, disabled }: { d: Device; flip: () => void; disabled: boolean }) {
  return (
    <div className="d">
      <header><Link className="circle back" to="/devices" aria-label="Back">{img('back')}</Link><h1>{d.name}</h1><span className="dots">{img('dots')}</span></header>
      <section className="summary today">
        <span className="circle ring">{img('bolt')}</span>
        <div><small>Today’s Usage</small><p><strong>--</strong> kWh</p><small>5.2 kWh today</small></div>
        <div className="state"><b>{d.on ? 'Online' : 'Offline'}</b><input className="sw" type="checkbox" role="switch" aria-label={d.name} checked={d.on} disabled={disabled} onChange={flip} /></div>
      </section>
      <h2>Overview</h2>
      <div className="grid">{stats.map(([l, i, v, u]) => <div key={i}><small>{l}</small><p>{img(i)}<span>{v} <em>{u}</em></span></p></div>)}</div>
      <section className="chart">
        <header><b>Energy Usage</b><span>Yearly</span></header>
        <div className="plot"><ul>{['80 kW', '50 kW', '20 kW', '10 kW', '0 kW'].map(x => <li key={x}>{x}</li>)}</ul><img src="/figma/chart.svg" alt="Energy usage by year" /></div>
        <p>{[2016, 2017, 2018, 2019, 2020].map(y => <span key={y}>{y}</span>)}</p>
      </section>
<<<<<<< HEAD
      <Link className="link" to="/schedules">{img('schedule')}<div><b>Schedules</b><small>2 active schedules</small></div>{img('next')}</Link>
      <Link className="link" to="/devices/$deviceId" params={{ deviceId: String(d.id) }}>{img('schedule')}<div><b>Device Information</b><small>Wifi</small></div>{img('next')}</Link>
=======
      {[['Schedules', '2 active schedules', '/schedules'], ['Device Information', 'Wifi', '/devices/' + d.id]].map(([t, s, h]) => (
        <Link className="link" key={t} to={h}>{img('schedule')}<div><b>{t}</b><small>{s}</small></div>{img('next')}</Link>
      ))}
>>>>>>> 665de2f (add router,forms and netlify)
    </div>
  );
}
