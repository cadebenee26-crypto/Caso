import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useWallets() {
  return useQuery({
    queryKey: [api.wallets.list.path],
    queryFn: async () => {
      const res = await fetch(api.wallets.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch wallets");
      return api.wallets.list.responses[200].parse(await res.json());
    },
  });
}

export function useDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { currency: string; amount: string }) => {
      const validated = api.wallets.deposit.input.parse(data);
      const res = await fetch(api.wallets.deposit.path, {
        method: api.wallets.deposit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Deposit failed");
      }
      return api.wallets.deposit.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.wallets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
    },
  });
}
