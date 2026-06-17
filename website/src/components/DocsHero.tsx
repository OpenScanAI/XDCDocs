import React from 'react';
import { cn } from '@site/src/lib/utils';

interface DocsHeroProps {
  title: string;
  description?: string;
  badge?: string;
  children?: React.ReactNode;
  className?: string;
  visual?: 'globe' | 'none';
  image?: string;
  imageAlt?: string;
}

export function DocsHero({ title, description, badge, children, className, visual = 'none', image, imageAlt }: DocsHeroProps) {
  return (
    <div
      className={cn(
        'not-prose relative mb-8 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/[0.03] via-background to-background p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:from-primary/[0.05] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)] sm:mb-10 sm:p-8',
        className
      )}
    >
      {visual === 'globe' && !image && (
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-30">
          <div className="h-full w-full bg-[radial-gradient(circle_at_center,rgba(30,144,255,0.15)_0%,transparent_70%)]" />
        </div>
      )}
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex-1">
          {badge && (
            <span className="mb-3 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-2.5 py-0.5 text-xs font-medium text-primary">
              {badge}
            </span>
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">{title}</h1>
          {description && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
          )}
          {children}
        </div>
        {image && (
          <div className="relative flex-shrink-0 lg:w-[320px] xl:w-[380px]">
            <div className="relative overflow-hidden rounded-xl border border-border/60 bg-muted/30 p-3 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:bg-muted/20 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
              <img
                src={image}
                alt={imageAlt || title}
                className="relative z-10 w-full rounded-lg object-contain"
                loading="eager"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DocsHero;
