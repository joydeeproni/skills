import { HighlightScene } from '@/components/whats-new/highlight-preview';
import { RELEASES } from '@/components/whats-new/highlights';
import type { Highlight } from '@/components/whats-new/releases';
import { SCENES } from '@/components/whats-new/scenes';
import { cn } from '@/lib/utils';

const BENTO_CARDS = 8;

/** `?release-bento&scene=<id>` shows one scene alone at its design size, for filming. */
function SceneAlone({ id }: { id: string }) {
  const Scene = SCENES[id];
  return (
    <div className="grid min-h-svh place-items-center bg-background">
      <div id="scene" className="w-[400px]">
        {Scene ? <Scene /> : `No scene named ${id}`}
      </div>
    </div>
  );
}

type TileSize = 'large' | 'medium' | 'small';

const TITLE: Record<TileSize, string> = {
  large: 'text-2xl',
  medium: 'text-lg',
  small: 'text-sm',
};
const NOTE: Record<TileSize, string> = {
  large: 'text-base line-clamp-2',
  medium: 'text-sm line-clamp-2',
  small: 'text-xs line-clamp-2',
};

function Tile({ highlight, size }: { highlight: Highlight; size: TileSize }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <HighlightScene highlight={highlight} grow />
      <div className="flex flex-col gap-1">
        <h2 className={cn('truncate font-semibold tracking-tight', TITLE[size])}>
          {highlight.title}
        </h2>
        <p className={cn('text-pretty text-muted-foreground', NOTE[size])}>{highlight.note}</p>
      </div>
    </section>
  );
}

/**
 * Laid out on the golden ratio: the hero takes 1.618 parts beside 1, the second tile steps down to
 * two small ones under it, and the rest fill a row of small tiles, the type stepping down with them.
 */
export default function ReleaseBento() {
  const sceneId = new URLSearchParams(window.location.search).get('scene');
  if (sceneId) return <SceneAlone id={sceneId} />;
  const release = RELEASES.find((r) => r.highlights.length) ?? RELEASES[0];
  const [hero, second, ...rest] = release.highlights.slice(0, BENTO_CARDS);
  const beside = rest.slice(0, 2);
  const below = rest.slice(2);
  const features = release.items.filter((item) => item.type === 'feature').length;

  return (
    <div className="flex min-h-svh flex-col gap-8 bg-background p-6 text-foreground md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            What&rsquo;s new
          </p>
          <h1 className="text-3xl font-medium tracking-tight">{release.title}</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {features} new features, {release.items.length} changes in all. Full list in What&rsquo;s
          new.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.618fr_1fr]">
        {hero ? <Tile highlight={hero} size="large" /> : null}
        <div className="flex min-w-0 flex-col gap-8">
          {second ? <Tile highlight={second} size="medium" /> : null}
          {beside.length ? (
            <div className="grid grid-cols-2 gap-6">
              {beside.map((h) => (
                <Tile key={h.key} highlight={h} size="small" />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {below.length ? (
        <div
          className={cn(
            'grid grid-cols-2 gap-6',
            below.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
          )}
        >
          {below.map((h) => (
            <Tile key={h.key} highlight={h} size="small" />
          ))}
        </div>
      ) : null}
    </div>
  );
}
