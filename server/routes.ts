import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingWallets = await storage.getWallets();
  if (existingWallets.length === 0) {
    // Create a mock user
    const user = await storage.createUser({ username: "mockuser", password: "password123" });
    
    // Create some wallets
    const wallet1 = await storage.createWallet({ userId: user.id, address: "0x123...abc", balance: "1000.50", currency: "USDC" });
    const wallet2 = await storage.createWallet({ userId: user.id, address: "0x456...def", balance: "2.5", currency: "ETH" });

    // Create transactions
    await storage.createTransaction({ walletId: wallet1.id, type: "deposit", amount: "1000.50", status: "completed" });
    await storage.createTransaction({ walletId: wallet2.id, type: "deposit", amount: "2.5", status: "completed" });

    // Create liquidity pools
    const pool1 = await storage.createLiquidityPool({ pair: "ETH/USDC", tvl: "15000000", apy: "12.5" });
    const pool2 = await storage.createLiquidityPool({ pair: "DATA/USDC", tvl: "5000000", apy: "45.2" });

    // Create data sources
    await storage.createDataSource({ userId: user.id, sourceName: "Browser Extension Data", incomeRate: "50", active: true });
    await storage.createDataSource({ userId: user.id, sourceName: "Trading Analytics", incomeRate: "120", active: true });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.wallets.list.path, async (req, res) => {
    const wallets = await storage.getWallets();
    res.json(wallets);
  });

  app.post(api.wallets.deposit.path, async (req, res) => {
    try {
      const input = api.wallets.deposit.input.parse(req.body);
      
      const wallets = await storage.getWallets();
      let targetWallet = wallets.find(w => w.currency === input.currency);
      
      if (!targetWallet) {
        // Find user to associate with
        const user = await storage.getUserByUsername("mockuser");
        if (user) {
          targetWallet = await storage.createWallet({
            userId: user.id,
            address: "0xNEW...WALLET",
            balance: "0",
            currency: input.currency
          });
        }
      }

      if (targetWallet) {
        const newBalance = (parseFloat(targetWallet.balance) + parseFloat(input.amount)).toString();
        const updatedWallet = await storage.updateWalletBalance(targetWallet.id, newBalance);
        
        await storage.createTransaction({
          walletId: updatedWallet.id,
          type: "deposit",
          amount: input.amount,
          status: "completed"
        });

        res.json(updatedWallet);
      } else {
        res.status(404).json({ message: "Wallet not found and could not be created" });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.transactions.list.path, async (req, res) => {
    const txs = await storage.getTransactions();
    res.json(txs);
  });

  app.get(api.liquidityPools.list.path, async (req, res) => {
    const pools = await storage.getLiquidityPools();
    res.json(pools);
  });

  app.get(api.liquidityPositions.list.path, async (req, res) => {
    const pos = await storage.getLiquidityPositions();
    res.json(pos);
  });

  app.post(api.liquidityPositions.create.path, async (req, res) => {
    try {
      const input = api.liquidityPositions.create.input.parse(req.body);
      const user = await storage.getUserByUsername("mockuser");
      
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const position = await storage.createLiquidityPosition({
        userId: user.id,
        poolId: input.poolId,
        amount: input.amount
      });
      res.status(201).json(position);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.get(api.dataSources.list.path, async (req, res) => {
    const sources = await storage.getDataSources();
    res.json(sources);
  });

  app.post(api.dataSources.create.path, async (req, res) => {
    try {
      const input = api.dataSources.create.input.parse(req.body);
      const user = await storage.getUserByUsername("mockuser");
      
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const source = await storage.createDataSource({
        userId: user.id,
        sourceName: input.sourceName,
        incomeRate: "10", // default mock rate
        active: true
      });
      res.status(201).json(source);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // Call seed database after routes are registered
  seedDatabase().catch(console.error);

  return httpServer;
}