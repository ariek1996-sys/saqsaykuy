import { integer, sqliteTable, text, index, check } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
export const reservations=sqliteTable('reservations',{
 id:text('id').primaryKey(),name:text('name').notNull(),phone:text('phone').notNull(),
 date:text('date').notNull(),time:text('time').notNull(),duration:integer('duration').notNull(),
 guests:integer('guests').notNull(),table:integer('table_id').notNull(),notes:text('notes').notNull().default(''),
 status:text('status').notNull().default('confirmed'),version:integer('version').notNull().default(1)
},t=>[
 index('reservation_day_table').on(t.date,t.table,t.status),
 check('valid_status',sql`${t.status} in ('confirmed','cancelled')`),
 check('valid_duration',sql`${t.duration} in (60,90,120)`),
 check('valid_guests',sql`${t.guests} between 1 and 8`),
 check('valid_table',sql`${t.table} between 1 and 6`)
]);
