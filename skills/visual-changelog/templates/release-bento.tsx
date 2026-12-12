import { HighlightScene } from '@/components/whats-new/highlight-preview';
import { RELEASES } from '@/components/whats-new/highlights';
import type { Highlight } from '@/components/whats-new/releases';
import { SCENES } from '@/components/whats-new/scenes';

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

function Tile({ highlight }: { highlight: Highlight }) {
  return (
    <section className="mb-6 flex break-inside-avoid flex-col gap-3">
      <HighlightScene highlight={highlight} grow />
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold tracking-tight">{highlight.title}</h2>
        <p className="line-clamp-4 text-sm text-pretty text-muted-foreground">{highlight.note}</p>
      </div>
    </section>
  );
}

/** The newest week with scenes as a masonry of columns, each tile as tall as its note needs. */
export default function ReleaseBento() {
  const sceneId = new URLSearchParams(window.location.search).get('scene');
  if (sceneId) return <SceneAlone id={sceneId} />;
  const release = RELEASES.find((r) => r.highlights.length) ?? RELEASES[0];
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

      <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
        {release.highlights.map((h) => (
          <Tile key={h.key} highlight={h} />
        ))}
      </div>
    </div>
  );
}
