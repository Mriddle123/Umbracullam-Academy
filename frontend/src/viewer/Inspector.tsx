import type { Discipline, ElementInfo } from '../types';
import { Icon } from '../components/Icon';
export function TradeToggles({ disciplines, layers, onChange }: { disciplines: Discipline[]; layers: string[]; onChange: (l: string[]) => void }) {
  const trades = disciplines.filter((d) => d.id !== 'bim-management');
  return (
    <div className="trades" role="group" aria-label="Show or hide trades">
      {trades.map((d) => {
        const on = layers.includes(d.id);
        // Click toggles a trade. Shift + click or double-click shows that trade alone.
        return <button key={d.id} type="button" className={on ? 'trade on' : 'trade'} aria-pressed={on} title="Double-click to show only this trade" onDoubleClick={() => onChange([d.id])}
          onClick={(e) => onChange(e.shiftKey ? [d.id] : on ? layers.filter((x) => x !== d.id) : [...layers, d.id])}><i style={{ background: d.color }} />{d.short}</button>;
      })}
      <button className="trade-all" onClick={() => onChange(trades.map((d) => d.id))}>Show all</button>
    </div>
  );
}
export function ElementPanel({ element, onClose }: { element: ElementInfo; onClose: () => void }) {
  return (
    <aside className="element-panel" aria-live="polite">
      <button className="icon-btn close" aria-label="Close details" onClick={onClose}><Icon name="close" size={18} /></button>
      <h3>{element.name}</h3><p>{element.summary}</p>
      <dl>{element.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h4>Coordination rules</h4><ul>{element.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      <p className="fine">Typical teaching values. Follow your project specification and local code.</p>
    </aside>
  );
}
