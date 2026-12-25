import { integer, jsonb, pgTable, text } from 'drizzle-orm/pg-core';
import type { Device } from '../src/data.js';

export const workspaces = pgTable('workspaces', {
  ownerId: text('owner_id').primaryKey(),
  revision: integer().notNull().default(0),
  devices: jsonb().$type<Device[]>().notNull(),
  days: jsonb().$type<string[]>().notNull(),
});
