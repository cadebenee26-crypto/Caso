import { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  trend?: number;
  trendLabel?: string;
  delay?: number;
}

export function StatCard({ title, value, icon, trend, trendLabel, delay = 0 }: StatCardProps) {
  return (
    <div
      className="glass-card hover-lift flex flex-col justify-between rounded-2xl p-6"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary ring-1 ring-primary/20">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <h3 className="font-display text-3xl font-bold tracking-tight text-foreground">{value}</h3>
        {trend !== undefined && (
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`flex items-center text-sm font-medium ${
                trend >= 0 ? "text-success" : "text-destructive"
              }`}
            >
              {trend >= 0 ? <TrendingUp className="mr-1 h-4 w-4" /> : <TrendingDown className="mr-1 h-4 w-4" />}
              {Math.abs(trend)}%
            </span>
            {trendLabel && <span className="text-xs text-muted-foreground">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
