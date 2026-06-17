import React, { useState } from 'react';
import { Network, ArrowRightLeft, Shield, Lock } from 'lucide-react';

const steps = [
  { icon: Lock, title: 'Lock Assets', description: 'Tokens are locked in a smart contract on the source chain.' },
  { icon: Network, title: 'Verify Proof', description: 'Validators confirm the lock transaction on the source chain.' },
  { icon: ArrowRightLeft, title: 'Mint Wrapped Assets', description: 'Equivalent wrapped tokens are minted on XDC.' },
  { icon: Shield, title: 'Use on XDC', description: 'Assets can now be used within the XDC ecosystem.' },
];

export function BridgeVisualizer() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Cross-Chain Bridge Flow</h3>
        </div>
      </div>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <button
                key={step.title}
                onClick={() => setActiveStep(index)}
                className="group flex flex-col items-center gap-2"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 transition-all ${
                    index <= activeStep
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="relative mb-6 h-1 rounded-full bg-border">
          <div
            className="absolute h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
          />
        </div>

        <div className="rounded-lg bg-muted p-5">
          <div className="mb-2 flex items-center gap-2">
            {React.createElement(steps[activeStep].icon, { className: 'h-5 w-5 text-primary' })}
            <h4 className="font-semibold">{steps[activeStep].title}</h4>
          </div>
          <p className="text-sm text-muted-foreground">{steps[activeStep].description}</p>
        </div>
      </div>
    </div>
  );
}

export default BridgeVisualizer;
