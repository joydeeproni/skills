import { HighlightCard } from './highlight-preview';
import { RELEASES } from './highlights';
import type { ItemType, Release } from './releases';

const ITEM_LABEL: Record<ItemType, string> = {
  feature: 'New',
  improvement: 'Improved',
  fix: 'Fixed',
};

function ReleaseItems({ items }: { items: Release['items'] }) {
  const groups = new Map<string, Release['items']>();
  for (const item of items) {
    const label = item.type ? ITEM_LABEL[item.type] : '';
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  return (
    <div className="flex flex-col gap-3">
      {[...groups].map(([label, grouped]) => (
        <div key={label} className="flex flex-col gap-1.5">
          {label ? <h4 className="text-xs font-medium text-muted-foreground">{label}</h4> : null}
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground marker:text-muted-foreground/50">
            {grouped.map((item) => (
              <li key={item.key}>{item.text}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Loaded when What's new opens, so the fragments and the scenes stay out of the first bundle. */
export default function ReleaseList() {
  return (
    <div className="flex flex-col gap-8 pt-1 pr-4">
      {RELEASES.map((release) => (
        <section key={release.key} className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">{release.title}</h3>
          {release.highlights.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {release.highlights.map((highlight) => (
                <HighlightCard key={highlight.key} highlight={highlight} />
              ))}
            </div>
          ) : null}
          <ReleaseItems items={release.items} />
        </section>
      ))}
    </div>
  );
}
