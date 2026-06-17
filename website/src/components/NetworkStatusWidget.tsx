import React, { useState } from 'react';
import { Activity, CheckCircle2, AlertCircle, Clock, Globe, Server } from 'lucide-react';

interface NetworkStatus {
  name: string;
  status: 'operational' | 'degraded' | 'maintenance';
  height: number;
  latency: number;
  icon: React.ElementType;
}

const initialNetworks: NetworkStatus[] = [
  { name: 'XDC Mainnet', status: 'operational', height: 76543210, latency: 45, icon: Globe },
  { name: 'Apothem Testnet', status: 'operational', height: 45234123, latency: 62, icon: Server },
  { name: 'Devnet', status: 'operational', height: 1234567, latency: 28, icon: Activity },
];

export function NetworkStatusWidget() {
  const [networks] = useState(initialNetworks);

  const statusConfig = {
    operational: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Operational', icon: CheckCircle2 },
    degraded: { color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Degraded', icon: AlertCircle },
    maintenance: { color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Maintenance', icon: Clock },
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Network Status</h3>
        </div>
      </div>
      <div className="divide-y divide-border">
        {networks.map((network) => {
          const config = statusConfig[network.status];
          const StatusIcon = config.icon;
          const NetworkIcon = network.icon;
          return (
            <div key={network.name} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <NetworkIcon className="h-4 w-4 text-foreground" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{network.name}</div>
                  <div className="text-xs text-muted-foreground">Block {network.height.toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">{network.latency}ms latency</div>
                </div>
                <div className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.bg} ${config.color}`}>
                  <StatusIcon className="h-3 w-3" />
                  <span className="hidden sm:inline">{config.label}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default NetworkStatusWidget;
