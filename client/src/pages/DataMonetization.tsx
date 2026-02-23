import { useState } from "react";
import { useDataSources, useCreateDataSource } from "@/hooks/use-data-sources";
import { Modal } from "@/components/ui/Modal";
import { Database, Link as LinkIcon, Zap, Activity, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function DataMonetization() {
  const { data: sources, isLoading } = useDataSources();
  const createMutation = useCreateDataSource();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [sourceName, setSourceName] = useState("");

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName.trim()) return;

    createMutation.mutate({ sourceName }, {
      onSuccess: () => {
        setIsOpen(false);
        setSourceName("");
        toast({
          title: "Source Connected",
          description: `Successfully connected ${sourceName}`,
        });
      },
      onError: (error) => {
        toast({
          title: "Connection Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    });
  };

  if (isLoading) return <div className="flex h-64 items-center justify-center text-primary"><Activity className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Data Monetization</h1>
          <p className="text-muted-foreground mt-1">Connect your data streams to passively earn tokens.</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent/80 px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/30 active:translate-y-0"
        >
          <LinkIcon className="h-4 w-4" /> Connect Source
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Earnings Summary Card */}
        <div className="glass-card hover-lift col-span-1 rounded-2xl bg-gradient-to-br from-card to-secondary/30 p-6 md:col-span-2 lg:col-span-full lg:flex lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-medium text-muted-foreground">Estimated Daily Yield</h3>
            <p className="mt-2 font-display text-4xl font-bold text-foreground">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">
                ~{sources?.reduce((acc, s) => acc + (s.active ? parseFloat(s.incomeRate) : 0), 0).toFixed(2)}
              </span>
              <span className="text-xl text-muted-foreground ml-2">DATA/day</span>
            </p>
          </div>
          <div className="mt-6 lg:mt-0 flex gap-4">
            <div className="rounded-xl bg-secondary/50 p-4 border border-border/50">
              <p className="text-sm text-muted-foreground mb-1">Active Streams</p>
              <p className="text-xl font-bold text-foreground">{sources?.filter(s => s.active).length || 0}</p>
            </div>
            <div className="rounded-xl bg-secondary/50 p-4 border border-border/50">
              <p className="text-sm text-muted-foreground mb-1">Total Earned</p>
              <p className="text-xl font-bold text-foreground">1,245 <span className="text-xs text-muted-foreground">DATA</span></p>
            </div>
          </div>
        </div>

        {/* Source Cards */}
        {sources?.map((source) => (
          <div key={source.id} className="glass-card flex flex-col justify-between rounded-2xl p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-accent ring-1 ring-border">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{source.sourceName}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`relative flex h-2 w-2`}>
                      {source.active && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${source.active ? 'bg-success' : 'bg-muted-foreground'}`}></span>
                    </span>
                    <span className="text-xs text-muted-foreground">{source.active ? 'Syncing live' : 'Inactive'}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
              <div className="flex items-center gap-2 text-sm">
                <Zap className="h-4 w-4 text-accent" />
                <span className="font-mono font-medium text-foreground">+{source.incomeRate}</span>
                <span className="text-muted-foreground">DATA/day</span>
              </div>
              <button className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                Configure
              </button>
            </div>
          </div>
        ))}
        {sources?.length === 0 && (
           <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-2xl">
             <Database className="h-8 w-8 mx-auto mb-3 opacity-50" />
             <p>No data sources connected yet. Start monetizing your data today.</p>
           </div>
        )}
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Connect Data Source">
        <form onSubmit={handleConnect} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Source Type / Name</label>
            <input
              type="text"
              required
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="e.g. Browser Analytics, Trading History"
              className="w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10 transition-all duration-200"
            />
          </div>
          
          <div className="rounded-xl bg-secondary/30 p-4 border border-border/50 text-sm text-muted-foreground space-y-2">
            <p className="flex items-center gap-2 text-foreground font-medium mb-3">
              <CheckCircle2 className="h-4 w-4 text-success" /> End-to-end encrypted
            </p>
            <p>Your data remains locally processed and is only used to compute aggregate hashes.</p>
            <p>You can revoke access and stop monetization at any time.</p>
          </div>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full rounded-xl bg-gradient-to-r from-accent to-accent/80 px-4 py-3 font-semibold text-accent-foreground shadow-lg shadow-accent/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/30 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed"
          >
            {createMutation.isPending ? "Connecting..." : "Connect Source"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
