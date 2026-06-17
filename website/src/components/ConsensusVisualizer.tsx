import React, { useState } from 'react';
import { Shield, AlertTriangle, Lock, Eye, Users } from 'lucide-react';

const steps = [
  {
    icon: Users,
    title: 'Proposal',
    description: 'Masternodes propose the next block based on round-robin scheduling.',
  },
  {
    icon: Eye,
    title: 'Verification',
    description: 'Validators verify block validity, signatures, and transaction correctness.',
  },
  {
    icon: Lock,
    title: 'Commit',
    description: 'Two-thirds majority commits the block through BFT voting.',
  },
  {
    icon: Shield,
    title: 'Finality',
    description: 'Block becomes irreversible with instant finality.',
  },
];

export function ConsensusVisualizer() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">XDPoS Consensus Flow</h3>
        </div>
      </div>
      <div className="p-5">
        <div className="relative mb-6 flex items-center justify-between">
          {steps.map((_, index) => (
            <React.Fragment key={index}>
              <button
                onClick={() => setActiveStep(index)}
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                  index <= activeStep
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                {index + 1}
              </button>
              {index < steps.length - 1 && (
                <div
                  className={`absolute top-1/2 h-0.5 -translate-y-1/2 transition-all ${
                    index < activeStep ? 'bg-primary' : 'bg-border'
                  }`}
                  style={{
                    left: `${(index / (steps.length - 1)) * 100 + 8}%`,
                    right: `${100 - ((index + 1) / (steps.length - 1)) * 100 - 8}%`,
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="rounded-lg bg-muted p-5">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {React.createElement(steps[activeStep].icon, { className: 'h-6 w-6' })}
          </div>
          <h4 className="text-lg font-semibold">{steps[activeStep].title}</h4>
          <p className="mt-2 text-sm text-muted-foreground">{steps[activeStep].description}</p>
        </div>

        <div className="mt-4 flex gap-2">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveStep(index)}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                index === activeStep ? 'bg-primary' : 'bg-border'
              }`}
              aria-label={`Step ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ConsensusVisualizer;
