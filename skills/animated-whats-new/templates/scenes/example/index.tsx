import { ArrowUp, Check, ChevronDown, RectangleHorizontal } from 'lucide-react';
import { type Act, Badge, Menu, Popover, Roll, Stage } from '@/vendor/stageshow/kit';

import { AppWindow } from '../app-window';
import '../look.css';
import './scene.css';

type S = {
  open: boolean;
  hover: number | undefined;
  model: string;
  resolution: string;
  hidden: boolean;
};

const initial: S = {
  open: false,
  hover: undefined,
  model: 'Studio Pro',
  resolution: '2K',
  hidden: false,
};
const POSTER: S = { ...initial, model: 'Studio 3', resolution: '4K' };

const MODELS = [
  { name: 'Studio Pro', note: 'Default' },
  { name: 'Studio 3', note: 'New' },
  { name: 'Studio 2' },
];

async function script(a: Act<S>) {
  await a.wait(900);
  await a.move('model');
  await a.wait(200);
  await a.click();
  await a.set({ open: true, hover: 0 });
  await a.wait(700);
  await a.move('model-1');
  await a.set({ hover: 1 });
  await a.wait(500);
  await a.click();
  await a.set({ model: 'Studio 3' });
  await a.wait(150);
  await a.set({ open: false });
  await a.wait(450);
  await a.set({ resolution: '4K' });
  await a.move('rest');
  await a.wait(2600);
  await a.set({ hidden: true });
  await a.wait(400);
  await a.snap({ ...initial, hidden: true });
  await a.set({ hidden: false });
  await a.wait(300);
}

/** A new model joins the list: the Model chip opens, the new model is picked, 4K is offered. */
export default function NanoBanana3Scene() {
  return (
    <Stage
      width={400}
      height={300}
      initial={initial}
      poster={POSTER}
      script={script}
      theme="dark"
      cursor={{ at: { x: 330, y: 258 } }}
      className="app-scene dark nb3"
    >
      {(s) => (
        <>
          <AppWindow title="Generate Image" active="gallery" className="nb3-window">
            <div className="nb3-feed">
              {[0, 1, 2].map((i) => (
                <span key={i} className="nb3-tile" />
              ))}
            </div>
            <div className="nb3-composer" data-hidden={s.hidden || undefined}>
              <div className="nb3-prompt">A cosy reading nook, warm morning light</div>
              <div className="nb3-chips">
                <span className="nb3-chip">
                  <RectangleHorizontal size={14} />
                  <span>16:9</span>
                </span>
                <span className="nb3-chip">
                  <Roll>{s.resolution}</Roll>
                </span>
                <span
                  className="nb3-chip"
                  data-target="model"
                  data-cursor="pointer"
                  data-open={s.open || undefined}
                >
                  <Roll>{s.model}</Roll>
                  <ChevronDown size={14} />
                </span>
                <span className="nb3-send">
                  <ArrowUp size={16} />
                </span>
              </div>
            </div>
            <Popover show={s.open} origin="bottom left" className="nb3-menu">
              <div className="nb3-menu-head">Models</div>
              <Menu
                value={s.hover}
                targets={MODELS.map((_, i) => `model-${i}`)}
                items={MODELS.map((m) => (
                  <span key={m.name} className="nb3-item" data-cursor="pointer">
                    <span>{m.name}</span>
                    {m.note === 'New' ? <Badge tone="success">New</Badge> : null}
                    {m.note === 'Default' ? <span className="nb3-note">Default</span> : null}
                    {m.name === s.model ? (
                      <Check size={14} className="nb3-check" />
                    ) : null}
                  </span>
                ))}
              />
            </Popover>
          </AppWindow>
          <span data-target="rest" className="nb3-rest" />
        </>
      )}
    </Stage>
  );
}
