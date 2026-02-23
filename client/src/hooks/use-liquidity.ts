import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLiquidityPools() {
  return useQuery({
    queryKey: [api.liquidityPools.list.path],
    queryFn: async () => {
      const res = await fetch(api.liquidityPools.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pools");
      return api.liquidityPools.list.responses[200].parse(await res.json());
    },
  });
}

export function useLiquidityPositions() {
  return useQuery({
    queryKey: [api.liquidityPositions.list.path],
    queryFn: async () => {
      const res = await fetch(api.liquidityPositions.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch positions");
      return api.liquidityPositions.list.responses[200].parse(await res.json());
    },
  });
}

export function useProvideLiquidity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { poolId: number; amount: string }) => {
      const validated = api.liquidityPositions.create.input.parse(data);
      const res = await fetch(api.liquidityPositions.create.path, {
        method: api.liquidityPositions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to provide liquidity");
      return api.liquidityPositions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.liquidityPositions.list.path] });
    },
  });
}
