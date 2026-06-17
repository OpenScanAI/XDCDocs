import React, { useState } from 'react';
import { Layers, Server, Database, Globe } from 'lucide-react';

const layers = [
  {
    name: 'Application Layer',
    icon: Globe,
    description: 'DApps, wallets, exchanges, and enterprise applications interact with the network.',
    color: 'bg-purple-500/10 text-purple-500',
  },
  {
    name: 'Smart Contract Layer',
    icon: Database,
    description: 'Solidity smart contracts execute business logic and token standards like XRC20/721/1155.',
    color: 'bg-blue-500/10 text-blue-500',
  },
  {
    name: 'Consensus Layer',
    icon: Server,
    description: 'XDPoS 2.0 ensures fast, secure, and energy-efficient block validation.',
    color: 'bg-emerald-500/10 text-emerald-500',
  },
  {
    name: 'Network Layer',
    icon: Layers,
    description: 'Peer-to-peer communication propagates transactions and blocks globally.',
    color: 'bg-amber-500/10 text-amber-500',
  },
];

export function ArchitectureLayers() {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">XDC Architecture Layers</h3>
        </div>
      </div>
      <div className="grid gap-4 p-5 lg:grid-cols-2">
        <div className="space-y-2">
          {layers.map((layer, index) => {
            const Icon = layer.icon;
            return (
              <button
                key={layer.name}
                onClick={() => setActiveLayer(index)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                  activeLayer === index
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-background hover:bg-muted'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${layer.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-medium">{layer.name}</span>
              </button>
            );
          })}
        </div>
        <div className={`rounded-lg p-5 transition-colors ${layers[activeLayer].color.replace('text-', 'bg-').replace('/10', '/5')}`}>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-background">
            {React.createElement(layers[activeLayer].icon, {
              className: `h-6 w-6 ${layers[activeLayer].color.split(' ')[1]}`,
            })}
          </div>
          <h4 className="text-lg font-semibold">{layers[activeLayer].name}</h4>
          <p className="mt-2 text-sm text-muted-foreground">{layers[activeLayer].description}</p>
        </div>
      </div>
    </div>
  );
}

export default ArchitectureLayers;
