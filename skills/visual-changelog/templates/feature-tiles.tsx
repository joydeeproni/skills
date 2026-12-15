import { cn } from '@/lib/utils';

import { HighlightScene } from './highlight-preview';
import type { Highlight } from './releases';

// The notes open with an emoji, which reads as noise once the title runs into the sentence.
const LEADING_EMOJI = /^(?:\p{Extended_Pictographic}|\u200d|\ufe0f)+\s*/u;

function Words({ highlight, clamp }: { highlight: Highlight; clamp: boolean }) {
  return (
    <p
      className={cn(
        'text-[15px] leading-snug text-pretty text-muted-foreground',
        clamp && 'line-clamp-3',
      )}
    >
      <span className="font-medium text-foreground">{highlight.title}</span>{' '}
      {highlight.note.replace(LEADING_EMOJI, '')}
    </p>
  );
}

export type FeatureTileProps = {
  highlight: Highlight;
  /** Words above a scene that fades out at its foot; otherwise the scene, then the words. */
  wordsOnTop?: boolean;
  /** Show the whole note rather than three lines of it. */
  fullNote?: boolean;
  className?: string;
};

/** A soft grey tile: one feature's animated scene with its name running into its description. */
export function FeatureTile({ highlight, wordsOnTop, fullNote, className }: FeatureTileProps) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-6 overflow-hidden rounded-2xl bg-muted/50 p-7',
        className,
      )}
    >
      {wordsOnTop ? <Words highlight={highlight} clamp={!fullNote} /> : null}
      <div
        className={cn(
          'flex min-h-0 flex-1 justify-center',
          wordsOnTop
            ? 'items-start [mask-image:linear-gradient(to_bottom,black_75%,transparent)]'
            : 'items-center',
        )}
      >
        <HighlightScene highlight={highlight} grow className="w-full max-w-[480px]" />
      </div>
      {wordsOnTop ? null : <Words highlight={highlight} clamp={!fullNote} />}
    </section>
  );
}

/** Rows cycle through `pattern` (tiles per row); a row with fewer tiles puts its words on top. */
export function FeatureTileGrid({
  highlights,
  pattern,
  tileClassName,
}: {
  highlights: Highlight[];
  pattern: [number, number];
  tileClassName?: string;
}) {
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
        const wide = pattern[r % 2] === Math.min(...pattern);
        return (
          <div key={row[0].key} className={cn('grid grid-cols-1 gap-3', columns[pattern[r % 2]])}>
            {row.map((h) => (
              <FeatureTile key={h.key} highlight={h} wordsOnTop={wide} className={tileClassName} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
