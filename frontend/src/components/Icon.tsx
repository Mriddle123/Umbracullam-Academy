const paths = {
  play: 'M7 4.5v15l12-7.5z', pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', first: 'M18 5l-7 7 7 7M6 5v14', close: 'M6 6l12 12M18 6L6 18',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', exit: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5', notes: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', laser: 'M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0M12 3v3M12 18v3M3 12h3M18 12h3',
  rail: 'M4 4h6v7H4zM4 14h6v6H4zM13 6h7M13 9h5M13 16h7M13 19h5', layers: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5', edit: 'M4 20h16M6 16l1-4 8-8 3 3-8 8z', undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 010 10', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', reset: 'M4 12a8 8 0 108-8 8 8 0 00-6 2.7M4 4v4h4',
  up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', search: 'M11 11m-6 0a6 6 0 1012 0 6 6 0 10-12 0M16 16l4 4', menu: 'M4 7h16M4 12h16M4 17h16', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', check: 'M5 12.5l4.5 4.5L19 7.5', grip: 'M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01',
};
export type IconName = keyof typeof paths;
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' || name === 'pause' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={name === 'grip' ? 2.6 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
);
