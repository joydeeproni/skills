import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

import { Box, Folder, House, Images, type LucideIcon, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Window } from '@/vendor/stageshow/kit';

import './app-window.css';

/** The product's own navigation icons, in its order. */
const RAIL: { id: string; Icon: LucideIcon }[] = [
  { id: 'home', Icon: House },
  { id: 'gallery', Icon: Images },
  { id: 'folders', Icon: Folder },
  { id: 'people', Icon: User },
  { id: '3d', Icon: Box },
];

export type AppWindowProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** The page title in the top bar, the one real word every scene's window carries. */
  title: string;
  /** The rail icon lit for this page. */
  active?: string;
  /** The 2nd bar's controls, left and right, as the app's page bar lays them out. */
  barStart?: ReactNode;
  barEnd?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/** The product in a browser: an icon rail, the top bar with the page title and the page bar. Restyle it to the product. */
export function AppWindow({
  title,
  active = 'home',
  barStart,
  barEnd,
  className,
  style,
  children,
  ...rest
}: AppWindowProps) {
  return (
    <Window
      {...rest}
      url="app.example.com"
      className={cn('app-window', className)}
      style={style}
    >
      <div className="app-window__app">
        <div className="app-window__rail">
          {RAIL.map((name) => (
            <span
              key={name}
              className="app-window__rail-item"
              data-on={name === active || undefined}
            >
              <Icon name={name} size={16} />
            </span>
          ))}
        </div>
        <div className="app-window__page">
          <div className="app-window__top">{title}</div>
          {barStart || barEnd ? (
            <div className="app-window__bar">
              <div className="app-window__bar-start">{barStart}</div>
              <div className="app-window__bar-end">{barEnd}</div>
            </div>
          ) : null}
          <div className="app-window__content">{children}</div>
        </div>
      </div>
    </Window>
  );
}
