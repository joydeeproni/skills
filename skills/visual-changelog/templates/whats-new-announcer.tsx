import { Dialog, DialogContent, Spinner } from '@/components/ui';
import { Suspense, lazy, useEffect, useState } from 'react';

import { LATEST_SCENE_DATE, markSeen, readSeenDate } from './whats-new-seen';

const WhatsNewCarousel = lazy(() => import('./whats-new-carousel'));

/**
 * Announces features added since the artist last looked, once, in a carousel. Someone who has never
 * seen What's new is not greeted with old news: their first visit only records where they start.
 */
export function WhatsNewAnnouncer({ onOpenChangelog }: { onOpenChangelog: () => void }) {
  const [since] = useState(readSeenDate);
  const [open, setOpen] = useState(
    () => since !== null && LATEST_SCENE_DATE !== null && LATEST_SCENE_DATE > since,
  );

  useEffect(() => {
    if (since === null) markSeen();
  }, [since]);

  const close = () => {
    markSeen();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogContent className="ph-no-capture sm:max-w-2xl">
        <Suspense
          fallback={
            <div className="flex h-[520px] items-center justify-center">
              <Spinner />
            </div>
          }
        >
          {open ? (
            <WhatsNewCarousel
              since={since}
              onDone={close}
              onSeeAll={() => {
                close();
                onOpenChangelog();
              }}
            />
          ) : null}
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}
