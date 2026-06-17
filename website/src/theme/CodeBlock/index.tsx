import React, { useState, useCallback, useRef } from 'react';
import OriginalCodeBlock from '@theme-original/CodeBlock';
import { Check, Copy } from 'lucide-react';
import { cn } from '@site/src/lib/utils';

// Map common language identifiers to display labels
const LANG_LABELS: Record<string, string> = {
  solidity: 'Solidity',
  sol: 'Solidity',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  python: 'Python',
  py: 'Python',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  yaml: 'YAML',
  yml: 'YAML',
  json: 'JSON',
  toml: 'TOML',
  go: 'Go',
  rust: 'Rust',
  sql: 'SQL',
  dockerfile: 'Dockerfile',
  html: 'HTML',
  css: 'CSS',
  jsx: 'JSX',
  tsx: 'TSX',
  xml: 'XML',
  graphql: 'GraphQL',
};

type CodeBlockProps = React.ComponentProps<typeof OriginalCodeBlock>;

export default function CodeBlockWrapper(props: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  // Resolve language label from className prop (e.g. "language-solidity")
  const langClass = (props.className || '') as string;
  const langKey = langClass.replace(/^language-/, '').toLowerCase();
  const langLabel = LANG_LABELS[langKey] || (langKey || '');

  const handleCopy = useCallback(async () => {
    const code = typeof props.children === 'string' ? props.children : '';
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      // Show toast
      setToastVisible(true);
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => {
        setToastVisible(false);
        setCopied(false);
      }, 2000);
    } catch {
      // Ignore — clipboard may not be available in all contexts
    }
  }, [props.children]);

  return (
    <div className="group relative my-6 overflow-hidden rounded-lg border border-border/70 bg-background shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:border-white/[0.07] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
      {/* Language label — top-left */}
      {langLabel && (
        <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-md border border-border/50 bg-background/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground backdrop-blur-sm dark:border-white/[0.08]">
          {langLabel}
        </div>
      )}

      <OriginalCodeBlock {...props} />

      {/* Copy button — top-right, appears on group hover */}
      <button
        type="button"
        id={`code-copy-${langKey}`}
        onClick={handleCopy}
        className={cn(
          'absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md border border-border/60 bg-background/95 text-muted-foreground opacity-0 shadow-sm backdrop-blur-sm transition-all duration-150',
          'hover:border-primary/40 hover:text-primary focus:opacity-100 group-hover:opacity-100',
          copied && 'border-emerald-500/50 text-emerald-500 hover:border-emerald-500/50 hover:text-emerald-500',
          'dark:border-white/[0.1] dark:bg-black/60'
        )}
        aria-label={copied ? 'Copied!' : 'Copy code to clipboard'}
        title={copied ? 'Copied!' : 'Copy'}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Inline toast */}
      {toastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="absolute right-3 top-14 z-20 flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-background/95 px-2.5 py-1.5 text-xs font-medium text-emerald-500 shadow-md backdrop-blur-sm animate-in slide-in-from-top-1 duration-200 dark:bg-black/80"
        >
          <Check className="h-3 w-3" />
          Copied!
        </div>
      )}
    </div>
  );
}
