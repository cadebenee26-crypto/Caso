import { useState } from "react";
import { useLiquidityPools, useLiquidityPositions, useProvideLiquidity } from "@/hooks/use-liquidity";
import { Modal } from "@/components/ui/Modal";
import { Droplets, TrendingUp, Activity, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function LiquidityPools() {
  const { data: pools, isLoading: isPoolsLoading } = useLiquidityPools();
  const { data: positions, isLoading: isPosLoading } = useLiquidityPositions();
  const provideMutation = useProvideLiquidity();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedPoolId, setSelectedPoolId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");

  const handleProvide = (poolId: number) => {
    setSelectedPoolId(poolId);
    setIsOpen(true);
  };

  const submitProvide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || !selectedPoolId) return;

    provideMutation.mutate({ poolId: selectedPoolId, amount }, {
      onSuccess: () => {
        setIsOpen(false);
        setAmount("");
        setSelectedPoolId(null);
        toast({
          title: "Liquidity Provided",
          description: "Successfully added to the pool",
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to Provide Liquidity",
          description: error.message,
          variant: "destructive",
        });
      }
    });
  };

  if (isPoolsLoading || isPosLoading) return <div className="flex h-64 items-center justify-center text-primary"><Activity className="h-8 w-8 animate-spin" /></div>;

  const getPositionForPool = (poolId: number) => {
    return positions?.filter(p => p.poolId === poolId).reduce((acc, curr) => acc + parseFloat(curr.amount), 0) || 0;
  };

  const selectedPool = pools?.find(p => p.id === selectedPoolId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Liquidity Pools</h1>
        <p className="text-muted-foreground mt-1">Provide liquidity to earn trading fees and yield.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {pools?.map((pool) => {
          const userPosition = getPositionForPool(pool.id);
          const hasPosition = userPosition > 0;
          
          return (
            <div key={pool.id} className={`glass-card rounded-2xl p-6 transition-all duration-300 ${hasPosition ? 'border-primary/30 ring-1 ring-primary/10' : ''}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary ring-1 ring-border">
                    <Droplets className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground">{pool.pair}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Lock className="h-3 w-3" /> TVL: ${parseFloat(pool.tvl).toLocaleString()}</span>
                      <span className="text-border">•</span>
                      <span className="flex items-center gap-1 text-success"><TrendingUp className="h-3 w-3" /> {pool.apy}% APY</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  {hasPosition && (
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-muted-foreground mb-1">Your Position</p>
                      <p className="font-mono font-medium text-foreground">{userPosition.toLocaleString()} LP</p>
                    </div>
                  )}
                  <button
                    onClick={() => handleProvide(pool.id)}
                    className="w-full sm:w-auto rounded-xl bg-secondary px-6 py-2.5 text-sm font-semibold text-foreground border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200"
                  >
                    Provide Liquidity
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={isOpen} onClose={() => { setIsOpen(false); setAmount(""); setSelectedPoolId(null); }} title={`Provide to ${selectedPool?.pair || 'Pool'}`}>
        <form onSubmit={submitProvide} className="space-y-5">
          <div className="space-y-2">
             <div className="flex justify-between items-center text-sm font-medium">
                <label className="text-foreground">Amount (LP Tokens)</label>
             </div>
             <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-foreground font-mono placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200"
            />
          </div>
          
          <div className="rounded-xl bg-secondary/30 p-4 border border-border/50 text-sm text-muted-foreground space-y-2">
            <div className="flex justify-between">
               <span>Current APY</span>
               <span className="text-success font-medium">{selectedPool?.apy}%</span>
            </div>
            <div className="flex justify-between">
               <span>Est. Network Fee</span>
               <span>~$2.50</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={provideMutation.isPending}
            className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/80 px-4 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed"
          >
            {provideMutation.isPending ? "Processing..." : "Confirm Deposit"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
