import { pgTable, serial, text, varchar, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const searchHistory = pgTable('search_history', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  query: text('query').notNull(),
  medicineName: varchar('medicine_name', { length: 255 }),
  resultData: jsonb('result_data'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedMedicines = pgTable('saved_medicines', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  medicineName: varchar('medicine_name', { length: 255 }).notNull(),
  details: jsonb('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
