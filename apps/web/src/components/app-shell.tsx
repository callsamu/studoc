import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type AppShellProps = ComponentProps<'div'> & {
  /** Content rendered in the fixed-height top bar (e.g. actions, title). */
  header?: ReactNode;
  /** Extra classes for the main content area. */
  contentClassName?: string;
};

/**
 * Full-viewport application layout: a shrink-to-fit header above a content
 * area that fills the remaining screen height without causing page overflow.
 */
export function AppShell({
  header,
  children,
  className,
  contentClassName,
  ...props
}: AppShellProps) {
  return (
    <div
      data-slot="app-shell"
      className={cn('flex h-dvh flex-col overflow-hidden', className)}
      {...props}
    >
      {header ? (
        <header className="flex shrink-0 items-center gap-2 px-5 py-1">
          {header}
        </header>
      ) : null}
      <main className={cn('min-h-0 flex-1 overflow-hidden', contentClassName)}>
        {children}
      </main>
    </div>
  );
}
