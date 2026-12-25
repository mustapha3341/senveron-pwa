import { ReactNode } from 'react';
import './home.css';

const Icon = ({ n, s = 24 }: { n: string; s?: number }) => <img src={`/figma/${n}.svg`} width={s} height={s} alt="" />;
const stats = [['energy', 'energy', '--', 'KwH'], ['power', 'power', '--', 'W'], ['Current', 'current', '2.03', 'A'], ['VOLATAGE', 'voltage', '229.7', 'V']];

export default function Home({ devices, workspaceStatus }: { devices: ReactNode[]; workspaceStatus?: ReactNode }) {
  return (
    <div className="h">
      <header><span className="logo"><img src="/figma/logo.png" alt="Senveron" /></span><a className="bell" href="#alerts" aria-label="Alerts"><Icon n="bell" /></a></header>
      <span className="wave"><Icon n="wave" s={16} /></span>
      <div className="greet">
        <div><small>Good morning!</small><p>Monitor your<br />energy Consumption</p></div>
        <button className="day"><Icon n="calendar" s={20} />Today<Icon n="chevron" /></button>
      </div>
      <section className="usage">
        <span className="bolt"><Icon n="bolt" /></span>
        <div><small>Today’s Usage</small><p><b>--</b> kWh</p></div>
        <i />
        <div className="cost"><small>Estimated Cost</small><p>$--</p></div>
      </section>
      <h2>Energy Overview</h2>
      <div className="cards">
        {stats.map(([label, icon, value, unit]) => (
          <div key={icon}><small>{label}</small><p><Icon n={icon} /><span>{value} <em>{unit}</em></span></p></div>
        ))}
      </div>
      <div className="title"><h2>Devices</h2><a href="#devices">View All</a></div>
      {workspaceStatus ?? (devices.length ? devices : (
        <div className="empty"><Icon n="antenna" s={32} /><p>No devices connected yet</p><small>Start adding your first smart system</small><a href="#add">Connect Device</a></div>
      ))}
      <a className="fab" href="#add" aria-label="Add a device"><Icon n="plus" /></a>
    </div>
  );
}
