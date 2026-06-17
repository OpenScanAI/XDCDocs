import React, { useEffect, useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@site/src/components/ui/tabs';

interface CodeTabsProps {
  defaultValue: string;
  children: React.ReactNode;
  group?: string;
}

const STORAGE_KEY = 'xdc-docs-code-language';

export function CodeTabs({ defaultValue, children, group = 'default' }: CodeTabsProps) {
  const [value, setValue] = useState(defaultValue);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed[group]) {
          setValue(parsed[group]);
        }
      }
    } catch {
      // ignore
    }
  }, [group]);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      parsed[group] = newValue;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // ignore
    }
  };

  if (!mounted) {
    return <div className="opacity-0">{children}</div>;
  }

  return (
    <Tabs value={value} onValueChange={handleChange} className="w-full">
      {children}
    </Tabs>
  );
}

export { TabsList, TabsTrigger, TabsContent };
