import { FeatureTileGrid } from '@/components/whats-new/feature-tiles';
import { RELEASES } from '@/components/whats-new/highlights';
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
        <FeatureTileGrid
          highlights={release.highlights}
          pattern={[2, 3]}
          tileClassName="h-[440px]"
        />
      </div>
    </div>
  );
}
