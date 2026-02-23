import { z } from 'zod';
import { 
  users, wallets, transactions, liquidityPools, liquidityPositions, dataSources
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  wallets: {
    list: {
      method: 'GET' as const,
      path: '/api/wallets',
      responses: {
        200: z.array(z.custom<typeof wallets.$inferSelect>()),
      }
    },
    deposit: {
      method: 'POST' as const,
      path: '/api/wallets/deposit',
      input: z.object({ currency: z.string(), amount: z.string() }),
      responses: {
        200: z.custom<typeof wallets.$inferSelect>(),
        400: errorSchemas.validation
      }
    }
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      }
    }
  },
  liquidityPools: {
    list: {
      method: 'GET' as const,
      path: '/api/liquidity-pools',
      responses: {
        200: z.array(z.custom<typeof liquidityPools.$inferSelect>()),
      }
    }
  },
  liquidityPositions: {
    list: {
      method: 'GET' as const,
      path: '/api/liquidity-positions',
      responses: {
        200: z.array(z.custom<typeof liquidityPositions.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/liquidity-positions',
      input: z.object({ poolId: z.number(), amount: z.string() }),
      responses: {
        201: z.custom<typeof liquidityPositions.$inferSelect>(),
        400: errorSchemas.validation
      }
    }
  },
  dataSources: {
    list: {
      method: 'GET' as const,
      path: '/api/data-sources',
      responses: {
        200: z.array(z.custom<typeof dataSources.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/data-sources',
      input: z.object({ sourceName: z.string() }),
      responses: {
        201: z.custom<typeof dataSources.$inferSelect>(),
        400: errorSchemas.validation
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
