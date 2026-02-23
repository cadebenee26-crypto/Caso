import { useWallets } from "@/hooks/use-wallets";
import { useTransactions } from "@/hooks/use-transactions";
import { useDataSources } from "@/hooks/use-data-sources";
import { StatCard } from "@/components/ui/StatCard";
import { DollarSign, Wallet as WalletIcon, Database, ArrowUpRight, ArrowDownLeft, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

const mockChartData = [
  { name: 'Mon', balance: 4000 },
  { name: 'Tue', balance: 4200 },
  { name: 'Wed', balance: 3900 },
  { name: 'Thu', balance: 4800 },
  { name: 'Fri', balance: 5100 },
  { name: 'Sat', balance: 4900 },
  { name: 'Sun', balance: 5400 },
];

export function Dashboard() {
  const { data: wallets, isLoading: isWalletsLoading } = useWallets();
  const { data: transactions, isLoading: isTxLoading } = useTransactions();
  const { data: dataSources, isLoading: isSourcesLoading } = useDataSources();

  const totalBalance = wallets?.reduce((acc, w) => acc + parseFloat(w.balance), 0) || 0;
  const activeSources = dataSources?.filter(s => s.active).length || 0;

  if (isWalletsLoading || isTxLoading || isSourcesLoading) {
    return <div className="flex h-64 items-center justify-center text-primary"><Activity className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Welcome back</h1>
        <p className="text-muted-foreground mt-1">Here's what's happening with your digital assets.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Portfolio Value"
          value={`$${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<DollarSign className="h-5 w-5" />}
          trend={12.5}
          trendLabel="vs last month"
          delay={100}
        />
        <StatCard
          title="Connected Wallets"
          value={wallets?.length.toString() || "0"}
          icon={<WalletIcon className="h-5 w-5" />}
          delay={200}
        />
        <StatCard
          title="Active Data Streams"
          value={activeSources.toString()}
          icon={<Database className="h-5 w-5" />}
          trend={1}
          trendLabel="new this week"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Chart Section */}
        <div className="glass-card col-span-1 rounded-2xl p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold text-foreground mb-6">Balance Overview</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="var(--muted-foreground)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="var(--muted-foreground)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--foreground)' }}
                  formatter={(value: number) => [`$${value}`, 'Balance']}
                />
                <Line 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="var(--primary)" 
                  strokeWidth={3} 
                  dot={false}
                  activeDot={{ r: 6, fill: 'var(--primary)', stroke: 'var(--background)', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-foreground mb-6">Recent Activity</h2>
          <div className="space-y-6">
            {transactions?.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    tx.type === 'deposit' ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium capitalize text-foreground">{tx.type}</p>
                    <p className="text-xs text-muted-foreground">
                      {tx.timestamp ? format(new Date(tx.timestamp), "MMM d, yyyy") : 'Recent'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-mono text-sm font-semibold ${tx.type === 'deposit' ? 'text-success' : 'text-foreground'}`}>
                    {tx.type === 'deposit' ? '+' : '-'}{parseFloat(tx.amount).toFixed(2)}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">{tx.status}</p>
                </div>
              </div>
            ))}
            {(!transactions || transactions.length === 0) && (
              <div className="text-center py-6 text-muted-foreground text-sm">No recent transactions</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
