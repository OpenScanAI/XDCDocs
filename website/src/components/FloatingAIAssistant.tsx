import React, { useState, useEffect } from 'react';
import { Bot, X } from 'lucide-react';
import { useLocation } from '@docusaurus/router';
import { AIChatbot } from '@site/src/components/AIChatbot';

export default function FloatingAIAssistant() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <AIChatbot open={open} onClose={() => setOpen(false)} currentPath={location.pathname} />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-[999] flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-105 hover:shadow-xl hover:shadow-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        title={open ? 'Close AI assistant' : 'Open AI assistant'}
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
    </>
  );
}
