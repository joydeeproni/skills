import { cn } from '@/lib/utils';

import type { Highlight } from './releases';
import { SCENES } from './scenes';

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
