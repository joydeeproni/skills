import { HighlightScene } from '@/components/whats-new/highlight-preview';
import { RELEASES } from '@/components/whats-new/highlights';
import type { Highlight } from '@/components/whats-new/releases';
import { SCENES } from '@/components/whats-new/scenes';
import { cn } from '@/lib/utils';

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

/** Rows alternate two wide tiles with the words on top and three with the words underneath. */
function rowsOf(highlights: Highlight[]): Highlight[][] {
  const rows: Highlight[][] = [];
  let i = 0;
  while (i < highlights.length) {
    const size = rows.length % 2 === 0 ? 2 : 3;
    rows.push(highlights.slice(i, i + size));
    i += size;
  }
  return rows;
}

// The notes open with an emoji, which reads as noise once the title runs into the sentence.
const LEADING_EMOJI = /^[\p{Extended_Pictographic}\u200d\ufe0f]+\s*/u;

function Words({ highlight }: { highlight: Highlight }) {
  return (
    <p className="line-clamp-3 text-[15px] leading-snug text-pretty text-muted-foreground">
      <span className="font-medium text-foreground">{highlight.title}</span>{' '}
      {highlight.note.replace(LEADING_EMOJI, '')}
    </p>
  );
}

function Tile({ highlight, wordsOnTop }: { highlight: Highlight; wordsOnTop: boolean }) {
  return (
    <section className="flex h-[440px] min-w-0 flex-col gap-6 overflow-hidden rounded-2xl bg-muted/50 p-7">
      {wordsOnTop ? <Words highlight={highlight} /> : null}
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
      {wordsOnTop ? null : <Words highlight={highlight} />}
    </section>
  );
}

export default function ReleaseBento() {
  const sceneId = new URLSearchParams(window.location.search).get('scene');
  if (sceneId) return <SceneAlone id={sceneId} />;
  const release = RELEASES.find((r) => r.highlights.length) ?? RELEASES[0];
  const features = release.items.filter((item) => item.type === 'feature').length;

  return (
    <div className="min-h-svh bg-background px-6 py-16 text-foreground">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-12">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-4xl font-medium tracking-tight">What&rsquo;s new</h1>
          <p className="max-w-md text-[15px] text-pretty text-muted-foreground">
            {release.title}: {features} new features and {release.items.length} changes in all. The
            full list is in What&rsquo;s new.
          </p>
        </header>
        <div className="flex flex-col gap-3">
          {rowsOf(release.highlights).map((row, r) => (
            <div
              key={row[0].key}
              className={cn(
                'grid grid-cols-1 gap-3',
                r % 2 === 0 ? 'md:grid-cols-2' : 'md:grid-cols-3',
              )}
            >
              {row.map((h) => (
                <Tile key={h.key} highlight={h} wordsOnTop={r % 2 === 0} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
