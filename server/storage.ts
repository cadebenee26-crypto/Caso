import { db } from "./db";
import { 
  users, wallets, transactions, liquidityPools, liquidityPositions, dataSources,
  type User, type InsertUser,
  type Wallet, type InsertWallet,
  type Transaction, type InsertTransaction,
  type LiquidityPool, type InsertLiquidityPool,
  type LiquidityPosition, type InsertLiquidityPosition,
  type DataSource, type InsertDataSource
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getWallets(): Promise<Wallet[]>;
  getWallet(id: number): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWalletBalance(id: number, newBalance: string): Promise<Wallet>;

  getTransactions(): Promise<Transaction[]>;
  createTransaction(tx: InsertTransaction): Promise<Transaction>;

  getLiquidityPools(): Promise<LiquidityPool[]>;
  createLiquidityPool(pool: InsertLiquidityPool): Promise<LiquidityPool>;

  getLiquidityPositions(): Promise<LiquidityPosition[]>;
  createLiquidityPosition(pos: InsertLiquidityPosition): Promise<LiquidityPosition>;

  getDataSources(): Promise<DataSource[]>;
  createDataSource(ds: InsertDataSource): Promise<DataSource>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getWallets(): Promise<Wallet[]> {
    return await db.select().from(wallets);
  }

  async getWallet(id: number): Promise<Wallet | undefined> {
    const [w] = await db.select().from(wallets).where(eq(wallets.id, id));
    return w;
  }

  async createWallet(wallet: InsertWallet): Promise<Wallet> {
    const [w] = await db.insert(wallets).values(wallet).returning();
    return w;
  }

  async updateWalletBalance(id: number, newBalance: string): Promise<Wallet> {
    const [w] = await db.update(wallets)
      .set({ balance: newBalance })
      .where(eq(wallets.id, id))
      .returning();
    return w;
  }

  async getTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions).orderBy(desc(transactions.timestamp));
  }

  async createTransaction(tx: InsertTransaction): Promise<Transaction> {
    const [t] = await db.insert(transactions).values(tx).returning();
    return t;
  }

  async getLiquidityPools(): Promise<LiquidityPool[]> {
    return await db.select().from(liquidityPools);
  }

  async createLiquidityPool(pool: InsertLiquidityPool): Promise<LiquidityPool> {
    const [p] = await db.insert(liquidityPools).values(pool).returning();
    return p;
  }

  async getLiquidityPositions(): Promise<LiquidityPosition[]> {
    return await db.select().from(liquidityPositions);
  }

  async createLiquidityPosition(pos: InsertLiquidityPosition): Promise<LiquidityPosition> {
    const [p] = await db.insert(liquidityPositions).values(pos).returning();
    return p;
  }

  async getDataSources(): Promise<DataSource[]> {
    return await db.select().from(dataSources);
  }

  async createDataSource(ds: InsertDataSource): Promise<DataSource> {
    const [d] = await db.insert(dataSources).values(ds).returning();
    return d;
  }
}

export const storage = new DatabaseStorage();