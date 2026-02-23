import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  address: text("address").notNull(),
  balance: text("balance").notNull().default("0"),
  currency: text("currency").notNull(), 
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  walletId: integer("wallet_id").notNull(),
  type: text("type").notNull(), 
  amount: text("amount").notNull(),
  status: text("status").notNull().default("completed"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const liquidityPools = pgTable("liquidity_pools", {
  id: serial("id").primaryKey(),
  pair: text("pair").notNull(), 
  tvl: text("tvl").notNull(),
  apy: text("apy").notNull(),
});

export const liquidityPositions = pgTable("liquidity_positions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  poolId: integer("pool_id").notNull(),
  amount: text("amount").notNull(),
});

export const dataSources = pgTable("data_sources", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  sourceName: text("source_name").notNull(), 
  incomeRate: text("income_rate").notNull(), 
  active: boolean("active").default(true),
});

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});
export const insertWalletSchema = createInsertSchema(wallets).omit({ id: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, timestamp: true });
export const insertLiquidityPoolSchema = createInsertSchema(liquidityPools).omit({ id: true });
export const insertLiquidityPositionSchema = createInsertSchema(liquidityPositions).omit({ id: true });
export const insertDataSourceSchema = createInsertSchema(dataSources).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = z.infer<typeof insertWalletSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type LiquidityPool = typeof liquidityPools.$inferSelect;
export type InsertLiquidityPool = z.infer<typeof insertLiquidityPoolSchema>;

export type LiquidityPosition = typeof liquidityPositions.$inferSelect;
export type InsertLiquidityPosition = z.infer<typeof insertLiquidityPositionSchema>;

export type DataSource = typeof dataSources.$inferSelect;
export type InsertDataSource = z.infer<typeof insertDataSourceSchema>;
