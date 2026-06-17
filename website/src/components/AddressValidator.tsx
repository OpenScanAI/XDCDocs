import React, { useState } from 'react';
import { CheckCircle2, XCircle, Search } from 'lucide-react';

export function AddressValidator() {
  const [address, setAddress] = useState('xdc8ba9bc4ce7a37d8a84ac7f8');
  const [isValid, setIsValid] = useState(false);

  const validate = (value: string) => {
    const regex = /^xdc[0-9a-fA-F]{40}$/;
    setIsValid(regex.test(value));
    setAddress(value);
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Address Validator</h3>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div className="relative">
          <input
            type="text"
            value={address}
            onChange={(e) => validate(e.target.value)}
            placeholder="Enter xdc... address"
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 pr-10 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isValid ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <XCircle className="h-5 w-5 text-red-500" />
            )}
          </div>
        </div>
        <div
          className={`rounded-lg p-3 text-sm font-medium ${
            isValid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
          }`}
        >
          {isValid ? 'Valid XDC address format' : 'Invalid XDC address format'}
        </div>
        <p className="text-xs text-muted-foreground">XDC addresses start with "xdc" followed by 40 hexadecimal characters.</p>
      </div>
    </div>
  );
}

export default AddressValidator;
