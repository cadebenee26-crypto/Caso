import { useState } from "react";
import { useWallets, useDeposit } from "@/hooks/use-wallets";
import { useTransactions } from "@/hooks/use-transactions";
import { Modal } from "@/components/ui/Modal";
import { Plus, Wallet as WalletIcon, ArrowDownLeft, ArrowUpRight, Copy, ExternalLink, Activity } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export function Wallets() {
  const { data: wallets, isLoading: isWalletsLoading } = useWallets();
  const { data: transactions, isLoading: isTxLoading } = useTransactions();
  const depositMutation = useDeposit();
  const { toast } = useToast();

  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [currency, setCurrency] = useState("USDC");
  const [amount, setAmount] = useState("");

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    depositMutation.mutate({ currency, amount }, {
      onSuccess: () => {
        setIsDepositOpen(false);
        setAmount("");
        toast({
          title: "Deposit Successful",
          description: `Successfully deposited ${amount} ${currency}`,
        });
      },
      onError: (error) => {
        toast({
          title: "Deposit Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    });
  };

  if (isWalletsLoading || isTxLoading) return <div className="flex h-64 items-center justify-center text-primary"><Activity className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Wallets</h1>
          <p className="text-muted-foreground mt-1">Manage your crypto and fiat balances.</p>
        </div>
        <button
          onClick={() => setIsDepositOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 active:translate-y-0"
        >
          <Plus className="h-4 w-4" /> Deposit Funds
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {wallets?.map((wallet) => (
          <div key={wallet.id} className="glass-card hover-lift flex flex-col justify-between rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary ring-1 ring-border">
                  <WalletIcon className="h-5 w-5" />
                </div>
                <h3 className="font-medium text-foreground">{wallet.currency} Wallet</h3>
              </div>
            </div>
            <div className="mt-6">
              <p className="font-display text-3xl font-bold text-foreground">
                {parseFloat(wallet.balance).toLocaleString()} <span className="text-lg text-muted-foreground">{wallet.currency}</span>
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-4">
                <div className="flex items-center gap-2 rounded-lg bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer transition-colors">
                  <span className="font-mono">{wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}</span>
                  <Copy className="h-3 w-3" />
                </div>
                <button className="text-xs font-medium text-primary hover:text-primary/80 flex items-center gap-1">
                  View <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {wallets?.length === 0 && (
           <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl">
             <WalletIcon className="h-8 w-8 mx-auto mb-3 opacity-50" />
             <p>No wallets found. Deposit funds to create one.</p>
           </div>
        )}
      </div>

      <div className="glass-card rounded-2xl p-6 mt-8">
        <h2 className="font-display text-xl font-semibold text-foreground mb-6">Transaction History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions?.map((tx) => (
                <tr key={tx.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        tx.type === 'deposit' ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'
                      }`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                      <span className="font-medium capitalize text-foreground">{tx.type}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono font-medium">
                    <span className={tx.type === 'deposit' ? 'text-success' : 'text-foreground'}>
                      {tx.type === 'deposit' ? '+' : '-'}{parseFloat(tx.amount).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center rounded-full bg-secondary/50 px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground ring-1 ring-inset ring-border">
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right text-muted-foreground">
                    {tx.timestamp ? format(new Date(tx.timestamp), "MMM d, yyyy HH:mm") : '-'}
                  </td>
                </tr>
              ))}
              {(!transactions || transactions.length === 0) && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-muted-foreground">No transactions found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isDepositOpen} onClose={() => setIsDepositOpen(false)} title="Deposit Funds">
        <form onSubmit={handleDeposit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 appearance-none"
            >
              <option value="USDC">USDC</option>
              <option value="ETH">ETH</option>
              <option value="BTC">BTC</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Amount</label>
            <div className="relative">
              <input
                type="number"
                step="0.000001"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border-2 border-border bg-background px-4 py-3 pr-16 text-foreground font-mono placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-muted-foreground font-medium">
                {currency}
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={depositMutation.isPending}
            className="w-full rounded-xl bg-gradient-to-r from-primary to-primary/80 px-4 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed"
          >
            {depositMutation.isPending ? "Processing..." : "Confirm Deposit"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
