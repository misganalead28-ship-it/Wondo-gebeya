import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const listings = pgTable('listings', {
  id: serial('id').primaryKey(),
  ownerUserId: integer('owner_user_id').references(() => users.id),
  title: text('title').notNull(),
  price: integer('price').notNull(),
  category: text('category').notNull(),
  location: text('location').notNull(),
  emoji: text('emoji').notNull(),
  condition: text('condition').notNull(),
  specs: text('specs').notNull(),
  description: text('description').notNull(),
  sellerCode: text('seller_code').notNull(),
  sellerPhone: text('seller_phone').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderCode: text('order_code').notNull().unique(),
  buyerUserId: integer('buyer_user_id')
    .references(() => users.id)
    .notNull(),
  itemId: integer('item_id')
    .references(() => listings.id)
    .notNull(),
  itemTitle: text('item_title').notNull(),
  price: integer('price').notNull(),
  commission: integer('commission').notNull(),
  location: text('location').notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  note: text('note').notNull(),
  status: text('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const buyerWishes = pgTable('buyer_wishes', {
  id: serial('id').primaryKey(),
  wishCode: text('wish_code').notNull().unique(),
  buyerUserId: integer('buyer_user_id')
    .references(() => users.id)
    .notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  budget: integer('budget').notNull(),
  note: text('note').default('').notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  status: text('status').default('pending').notNull(),
  agentReply: text('agent_reply').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const agentConfigs = pgTable('agent_configs', {
  id: serial('id').primaryKey(),
  ownerUserId: integer('owner_user_id')
    .references(() => users.id)
    .notNull()
    .unique(),
  label: text('label').notNull(),
  codeHash: text('code_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  listings: many(listings),
  orders: many(orders),
  wishes: many(buyerWishes),
  agentConfig: one(agentConfigs),
}));

export const listingsRelations = relations(listings, ({ one, many }) => ({
  owner: one(users, {
    fields: [listings.ownerUserId],
    references: [users.id],
  }),
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  buyer: one(users, {
    fields: [orders.buyerUserId],
    references: [users.id],
  }),
  item: one(listings, {
    fields: [orders.itemId],
    references: [listings.id],
  }),
}));

export const buyerWishesRelations = relations(buyerWishes, ({ one }) => ({
  buyer: one(users, {
    fields: [buyerWishes.buyerUserId],
    references: [users.id],
  }),
}));

export const agentConfigsRelations = relations(agentConfigs, ({ one }) => ({
  owner: one(users, {
    fields: [agentConfigs.ownerUserId],
    references: [users.id],
  }),
}));
