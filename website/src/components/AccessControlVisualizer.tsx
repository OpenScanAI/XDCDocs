import React, { useState } from 'react';
import { Shield, AlertTriangle, Lock, UserCheck } from 'lucide-react';

const roles = [
  {
    name: 'Owner',
    icon: Shield,
    color: 'bg-amber-500/10 text-amber-500',
    permissions: ['Upgrade contract', 'Transfer ownership', 'Emergency pause'],
  },
  {
    name: 'Admin',
    icon: UserCheck,
    color: 'bg-blue-500/10 text-blue-500',
    permissions: ['Manage validators', 'Update parameters', 'Grant roles'],
  },
  {
    name: 'Pauser',
    icon: AlertTriangle,
    color: 'bg-red-500/10 text-red-500',
    permissions: ['Pause operations', 'Resume operations'],
  },
  {
    name: 'Minter',
    icon: Lock,
    color: 'bg-emerald-500/10 text-emerald-500',
    permissions: ['Mint tokens', 'Burn tokens'],
  },
];

export function AccessControlVisualizer() {
  const [activeRole, setActiveRole] = useState(roles[0]);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Access Control Roles</h3>
        </div>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="space-y-2">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.name}
                onClick={() => setActiveRole(role)}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                  activeRole.name === role.name
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-background hover:bg-muted'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${role.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-medium">{role.name}</span>
              </button>
            );
          })}
        </div>
        <div className="rounded-lg bg-muted p-4">
          <div className="mb-3 flex items-center gap-2">
            {React.createElement(activeRole.icon, {
              className: `h-5 w-5 ${activeRole.color.split(' ')[1]}`,
            })}
            <h4 className="font-semibold">{activeRole.name} Permissions</h4>
          </div>
          <ul className="space-y-2">
            {activeRole.permissions.map((perm) => (
              <li key={perm} className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {perm}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default AccessControlVisualizer;
