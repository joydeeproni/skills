import { useId, useState } from 'react';
import { flushSync } from 'react-dom';

import { cn } from '@/lib/utils';

import { HighlightScene } from './highlight-preview';
import type { Highlight } from './releases';
import './feature-tiles.css';

// The notes open with an emoji, which reads as noise once the title runs into the sentence.
const LEADING_EMOJI = /^(?:\p{Extended_Pictographic}|‍|️)+\s*/u;
// About what two lines of a tile hold; a longer note gets Read more.
const SHORT_NOTE = 110;

/**
 * Runs a change that moves tiles as a view transition, so a tile morphs into its new size and its
 * neighbours slide to theirs. Browsers without it, and reduced motion, just change.
 */
export function morph(update: () => void) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) return update();
  // A transition the browser cannot capture (a name already on screen) is skipped, not an error.
  document.startViewTransition(() => flushSync(update)).ready.catch(() => undefined);
}

/** One per grid or carousel, so the same feature shown twice never shares a transition name. */
export function useMorphScope() {
  return useId().replace(/[^a-z0-9]/gi, '');
}

const transitionName = (scope: string, key: string) =>
  `feature-tile-${scope}-${key.replace(/[^a-z0-9-]/gi, '-')}`;

export type FeatureTileProps = {
  highlight: Highlight;
  /** From `useMorphScope` in the grid or carousel that holds the tile. */
  scope: string;
  /** Words above a scene that fades out at its foot; otherwise the scene, then the words. */
  wordsOnTop?: boolean;
  /** Opened by Read more: the whole note, a bigger scene, and the tile's own height. */
  expanded?: boolean;
  onToggle?: () => void;
  /** The tile's size while it is closed. */
  className?: string;
  /** Keep the closed size when open (a carousel slide): the scene shrinks and the note scrolls. */
  keepSize?: boolean;
};

/** A soft grey tile: one feature's animated scene with its name running into its description. */
export function FeatureTile({
  highlight,
  scope,
  wordsOnTop,
  expanded = false,
  onToggle,
  className,
  keepSize = false,
}: FeatureTileProps) {
  const contained = expanded && keepSize;
  const note = highlight.note.replace(LEADING_EMOJI, '');
  const long = note.length > SHORT_NOTE && onToggle !== undefined;
  const top = wordsOnTop && !expanded;
  const words = (
    <div
      className={cn(
        'flex flex-col items-start gap-2',
        contained && 'min-h-0 flex-1 overflow-y-auto pr-1',
      )}
    >
      <p
        className={cn(
          'text-[15px] leading-snug text-pretty text-muted-foreground',
          !expanded && 'line-clamp-2',
        )}
      >
        <span className="font-medium text-foreground">{highlight.title}</span> {note}
      </p>
      {long ? (
        <button
          type="button"
          onClick={onToggle}
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  );
  return (
    <section
      className={cn(
        'feature-tile flex min-w-0 flex-col gap-6 overflow-hidden rounded-2xl bg-muted/50 p-7',
        (!expanded || keepSize) && className,
      )}
      style={{ viewTransitionName: transitionName(scope, highlight.key) }}
    >
      {top ? words : null}
      <div
        className={cn(
          'flex min-h-0 justify-center',
          contained ? 'h-[45%] flex-none' : 'flex-1',
          top
            ? 'items-start [mask-image:linear-gradient(to_bottom,black_75%,transparent)]'
            : 'items-center',
        )}
      >
        <HighlightScene
          highlight={highlight}
          grow
          className={cn(
            'w-full',
            contained ? 'max-w-[240px]' : expanded ? 'max-w-[640px]' : 'max-w-[480px]',
          )}
        />
      </div>
      {top ? null : words}
    </section>
  );
}

/**
 * Rows cycle through `pattern` (tiles per row); a row with fewer tiles puts its words on top. A
 * tile opened by Read more takes a row of its own, above the rest of its row.
 */
export function FeatureTileGrid({
  highlights,
  pattern,
  tileClassName,
}: {
  highlights: Highlight[];
  pattern: [number, number];
  tileClassName?: string;
}) {
  const scope = useMorphScope();
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string) => morph(() => setOpen((was) => (was === key ? null : key)));

  const rows: Highlight[][] = [];
  for (let i = 0; i < highlights.length; ) {
    const size = pattern[rows.length % 2];
    rows.push(highlights.slice(i, i + size));
    i += size;
  }
  const columns: Record<number, string> = {
    1: '',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
  };
  return (
    <div className="flex flex-col gap-3">
      {rows.map((row, r) => {
        const count = pattern[r % 2];
        const wide = count === Math.min(...pattern);
        const opened = row.find((h) => h.key === open);
        const rest = row.filter((h) => h !== opened);
        return (
          <div key={row[0].key} className="flex flex-col gap-3">
            {opened ? (
              <FeatureTile
                highlight={opened}
                scope={scope}
                expanded
                onToggle={() => toggle(opened.key)}
              />
            ) : null}
            {rest.length ? (
              <div className={cn('grid grid-cols-1 gap-3', columns[count])}>
                {rest.map((h) => (
                  <FeatureTile
                    key={h.key}
                    highlight={h}
                    scope={scope}
                    wordsOnTop={wide}
                    onToggle={() => toggle(h.key)}
                    className={tileClassName}
                  />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
