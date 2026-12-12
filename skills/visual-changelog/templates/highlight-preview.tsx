import { Badge } from '@/components/ui/badge';

import { cn } from '@/lib/utils';

import type { Highlight, HighlightKind } from './releases';
import { SCENES } from './scenes';

export const KIND_LABEL: Record<HighlightKind, string> = {
  new: 'New',
  changed: 'Improved',
  fixed: 'Fixed',
};

/** The highlight's animated scene, scaled to the width it is given; `grow` lets it pass 400px. */
export function HighlightScene({
  highlight,
  grow,
  className,
}: {
  highlight: Highlight;
  grow?: boolean;
  className?: string;
}) {
  const Scene = SCENES[highlight.demo];
  if (!Scene) return null;
  return (
    <div
      aria-hidden
      data-ss-fill={grow || undefined}
      className={cn('ph-no-capture min-w-0', className)}
    >
      <Scene />
    </div>
  );
}

export function HighlightCard({ highlight }: { highlight: Highlight }) {
  return (
    <figure className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-2">
      <HighlightScene highlight={highlight} />
      <figcaption className="flex flex-col gap-1 px-1 pb-1">
        <div className="flex items-center gap-2">
          <Badge variant={highlight.kind === 'new' ? 'default' : 'secondary'}>
            {KIND_LABEL[highlight.kind]}
          </Badge>
          <span className="text-sm font-semibold">{highlight.title}</span>
        </div>
        <p className="line-clamp-3 text-sm text-pretty text-muted-foreground">{highlight.note}</p>
      </figcaption>
    </figure>
  );
}
