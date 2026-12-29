/** Dimensioned section through the corridor ceiling void. 1 mm = 0.4 units. */
const Y = (mm: number) => 40 + (4200 - mm) * 0.4;
const Dim = ({ x, from, to, text, on, strong }: { x: number; from: number; to: number; text: string; on: boolean; strong?: boolean }) => {
  const small = (to - from) * 0.4 < 40, c = strong ? 'var(--primary)' : 'var(--text)';
  return <g className={on ? 'build on' : 'build'} stroke={c} strokeWidth="1.6">
    <path d={`M${x - 14} ${Y(from)}H${x + 14}M${x - 14} ${Y(to)}H${x + 14}M${x} ${Y(from)}V${Y(to)}`} fill="none" /><path d={`M${x - 6} ${Y(from) + 6}l12-12M${x - 6} ${Y(to) + 6}l12-12`} strokeWidth="2.4" />
    <text x={x + (small ? 24 : 18)} y={Y((from + to) / 2) + 7} fill={c} stroke="none" className="num">{text}</text>
  </g>;
};
const Level = ({ mm, text, on }: { mm: number; text: string; on: boolean }) => (
  <g className={on ? 'build on' : 'build'}><path d={`M40 ${Y(mm)}H250`} stroke="var(--muted)" strokeDasharray="10 5 2 5" /><path d={`M60 ${Y(mm)}l-9-14h18z`} fill="var(--muted)" /><text x="78" y={Y(mm) - 8} className="num">+{mm.toLocaleString('en')}</text><text x="78" y={Y(mm) + 20} className="small">{text}</text></g>
);
export function SectionDrawing({ upto }: { upto: number }) {
  const on = (n: number) => upto >= n;
  return (
    <svg viewBox="0 0 1070 700" className="section-svg" role="img" aria-label="Section through the ceiling void with levels and dimensions">
      <defs>
        <pattern id="conc" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#dfe2e5" /><circle cx="6" cy="8" r="1.4" fill="#8d959c" /><circle cx="19" cy="17" r="1.8" fill="#8d959c" /><path d="M12 3l4 2-4 2z" fill="#a4abb1" /></pattern>
        <pattern id="ins" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0M-3 3L3-3M9 15l6-6" stroke="#6f9fc0" strokeWidth="1.2" /></pattern>
      </defs>
      <rect x="250" y={Y(4200)} width="520" height="80" fill="url(#conc)" stroke="var(--text)" strokeWidth="2.5" />
      <rect x="250" y={Y(4000)} width="520" height="240" fill="url(#conc)" stroke="var(--text)" strokeWidth="2.5" />
      <text x="510" y={Y(3700)} textAnchor="middle" className="tag">Beam, seen in elevation</text>
      <path d={`M250 ${Y(2700)}H770v8H250z`} fill="#fff" stroke="var(--text)" strokeWidth="2" />
      {[250, 490, 730].map((x) => <path key={x} d={`M${x} ${Y(2700) - 6}h12v14h-12z`} fill="var(--text)" />)}
      <Level mm={2700} text="Finished ceiling" on />
      <Level mm={4000} text="Slab soffit" on={on(1)} />
      <Level mm={3400} text="Beam soffit" on={on(2)} />
      <Dim x={810} from={3400} to={4000} text="600" on={on(2)} />
      <g className={on(3) ? 'build on' : 'build'}>
        <rect x="330" y={Y(3350)} width="340" height="180" fill="#e6f0f6" stroke="#2f7fb5" strokeWidth="2" /><rect x="330" y={Y(3350)} width="340" height="180" fill="url(#ins)" />
        <rect x="340" y={Y(3325)} width="320" height="160" fill="#f4f8fa" stroke="var(--text)" strokeWidth="2.5" /><path d={`M340 ${Y(3325)}l320 160M660 ${Y(3325)}l-320 160`} stroke="#2f7fb5" /><rect x="412" y={Y(3125) - 20} width="176" height="38" fill="#f4f8fa" />
        <text x="500" y={Y(3125) + 7} textAnchor="middle" className="num">800 × 400</text>
      </g>
      <Dim x={810} from={3350} to={3400} text="50 clearance" on={on(3)} strong />
      <Dim x={810} from={2900} to={3350} text="450 insulated" on={on(4)} />
      <Dim x={810} from={2700} to={2900} text="200 left" on={on(5)} strong />
      <Dim x={1040} from={2700} to={4000} text="" on={on(6)} /><g className={on(6) ? 'build on' : 'build'}><text x="1026" y={Y(3350)} transform={`rotate(-90 1026 ${Y(3350)})`} textAnchor="middle" className="num">1,300 total</text></g>
      <text x="250" y="684" className="small">Dimensions in millimetres. Levels from finished floor.</text>
    </svg>
  );
}
