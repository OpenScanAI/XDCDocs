import React, { useState } from 'react';
import { Send, CheckCircle2, Clock, Box } from 'lucide-react';

const stages = [
  { id: 'broadcasted', title: 'Broadcasted', description: 'Transaction sent to the network' },
  { id: 'included', title: 'Included', description: 'Transaction added to a block' },
  { id: 'reversible', title: 'Reversible', description: 'Block confirmed but not yet final' },
  { id: 'finalized', title: 'Finalized', description: 'Transaction is irreversible' },
];

export function TransactionLifecycle() {
  const [activeStage, setActiveStage] = useState(3);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Send className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Transaction Lifecycle</h3>
        </div>
      </div>
      <div className="p-5">
        <div className="relative flex justify-between">
          {stages.map((stage, index) => (
            <button
              key={stage.id}
              onClick={() => setActiveStage(index)}
              className="group relative z-10 flex flex-col items-center gap-2"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                  index <= activeStage
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                {index < activeStage ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : index === activeStage ? (
                  <Clock className="h-5 w-5" />
                ) : (
                  <Box className="h-5 w-5" />
                )}
              </div>
              <span
                className={`text-xs font-medium transition-colors ${
                  index <= activeStage ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {stage.title}
              </span>
            </button>
          ))}
          <div className="absolute left-0 right-0 top-5 h-0.5 bg-border">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${(activeStage / (stages.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-muted p-4">
          <h4 className="font-semibold">{stages[activeStage].title}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{stages[activeStage].description}</p>
          <div className="mt-3 text-xs text-muted-foreground">
            {activeStage === 3 ? 'Typical time on XDC: ~2-4 seconds' : `Step ${activeStage + 1} of ${stages.length}`}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionLifecycle;
