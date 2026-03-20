import { pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  url: text('url').notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const streams = pgTable('streams', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  streamKey: text('stream_key').notNull().unique(),
  userId: integer('user_id').references(() => users.id).notNull(),
  isLive: integer('is_live').default(0).notNull(), // SQLite style but using pg integer for simplicity
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
