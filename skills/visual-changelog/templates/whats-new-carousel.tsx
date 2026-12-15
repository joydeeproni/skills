import {
  Button,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { useState } from 'react';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

import { FeatureTile, morph, useMorphScope } from './feature-tiles';
import { FRAGMENTS } from './highlights';
import { fragmentWeeks } from './releases';

const MAX_SLIDES = 8;

/** Features with a scene added after `since`, newest first; without one, the newest week's. */
function newHighlights(since: string | null) {
  const weeks = fragmentWeeks(FRAGMENTS).filter((week) => week.highlights.length);
  if (!since) return (weeks[0]?.highlights ?? []).slice(0, MAX_SLIDES);
  return weeks
    .flatMap((week) => week.highlights)
    .filter((highlight) => highlight.key.slice(0, 10) > since)
    .slice(0, MAX_SLIDES);
}

export type WhatsNewCarouselProps = {
  since: string | null;
  onSeeAll: () => void;
  onDone: () => void;
};

/** The body of the update announcement: one feature per slide, its scene playing. */
export default function WhatsNewCarousel({ since, onSeeAll, onDone }: WhatsNewCarouselProps) {
  const [slides] = useState(() => newHighlights(since));
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const scope = useMorphScope();
  const last = slides.length - 1;
  const go = (next: number) => {
    setOpen(null);
    setIndex(Math.max(0, Math.min(last, next)));
  };

  return (
    <div
      className="flex min-w-0 flex-col gap-5"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1);
        if (event.key === 'ArrowLeft') go(index - 1);
      }}
    >
      <DialogHeader>
        <DialogTitle>What&rsquo;s new</DialogTitle>
        <DialogDescription>
          {slides.length === 1
            ? 'One new feature since your last visit.'
            : `${slides.length} new features since your last visit.`}
        </DialogDescription>
      </DialogHeader>

      <div className="overflow-hidden rounded-2xl" aria-roledescription="carousel">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((highlight, i) => (
            <div
              key={highlight.key}
              className="w-full shrink-0"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${highlight.title}`}
              aria-hidden={i !== index}
              inert={i !== index}
            >
              <FeatureTile
                highlight={highlight}
                scope={scope}
                keepSize
                expanded={open === highlight.key}
                onToggle={() =>
                  morph(() => setOpen((was) => (was === highlight.key ? null : highlight.key)))
                }
                className="h-[440px]"
              />
            </div>
          ))}
        </div>
      </div>

      <DialogFooter className="items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          {slides.map((highlight, i) => (
            <button
              key={highlight.key}
              type="button"
              aria-label={`Show ${highlight.title}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-5 bg-foreground' : 'w-1.5 bg-muted-foreground/40',
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onSeeAll}>
            See all changes
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous feature"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={18} />
          </Button>
          {index < last ? (
            <Button size="sm" onClick={() => go(index + 1)}>
              Next
              <ChevronRight size={18} />
            </Button>
          ) : (
            <Button size="sm" onClick={onDone}>
              Got it
            </Button>
          )}
        </div>
      </DialogFooter>
    </div>
  );
}
