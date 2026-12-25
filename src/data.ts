export type Device = { id: number; name: string; on: boolean };
export const usage = { kwh: 12.4, cost: 4.12, energy: 22, power: 466 };
export const devices = [
  { id: 1, name: 'LG Television', on: true },
  { id: 2, name: 'LG Television', on: true },
  { id: 3, name: 'HVAC System', on: false },
  { id: 4, name: 'Solar Inverter', on: false },
];
export const alerts = [
  { id: 1, device: 'LG Television', text: 'High energy consumption', tone: 'critical' },
  { id: 2, device: 'LG Television', text: 'HVAC is using more energy', tone: 'warning' },
  { id: 3, device: 'Solar Inverter', text: 'Connected', tone: 'ok' },
];
export const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const deviceNames = ['Television', 'Fan', 'Lighting', 'Speaker', 'Router'];
