import { useState } from 'react';
import { ELEMENT_LOD, LEVELS, LODS, type ElementLod } from '../data/lod';
import { useStore } from '../lib/store';
import type { Lod } from './scenes';
import { TradeToggles } from './Inspector';
import { TRADES, Viewer } from './Viewer';

const SCENES = {
  plenum: { name: 'Corridor ceiling', first: 'duct', pins: ['duct', 'chw-pipe', 'drain-pipe', 'sprinkler', 'tray', 'elv-tray', 'beam', 'diffuser'], label: 'Interactive model of a coordinated corridor ceiling with ducts, pipes, cable trays and sprinklers' },
  riser: { name: 'Riser shaft', first: 'riser-duct', pins: ['riser-duct', 'riser-chw', 'riser-stack', 'riser-fire', 'riser-tray', 'riser-elv', 'riser-slab', 'riser-wall'], label: 'Interactive model of a building services riser shaft' },
};
/** Data known at a level. From LOD 300 an assumed value is confirmed, or dropped when a definite one replaces it. */
function known(all: ElementLod['info'], lod: Lod): ElementLod['info'] {
  const now = all.filter(([l]) => l <= lod); if (lod < 300) return now;
  return now.flatMap(([l, k, v]): ElementLod['info'] => {
    const name = k.replace(/^Assumed (.)/, (_, c: string) => c.toUpperCase());
    return name !== k && now.some(([, other]) => other === name) ? [] : [[l, name, v.replace(', assumed', '')]];
  });
}
/** The model, its trade layers, the LOD switcher and the element inspector. */
export function Workbench({ scene }: { scene: 'plenum' | 'riser' }) {
  const { content } = useStore(), s = SCENES[scene];
  const [layers, setLayers] = useState(TRADES), [picked, setPicked] = useState<string | null>(null), [lod, setLod] = useState<Lod>(300);
  const list = content.elements.filter((e) => e.id !== 'clash-pipe' && !e.id.startsWith('el-') && (scene === 'riser') === e.id.startsWith('riser'));
  const el = list.find((e) => e.id === (picked ?? s.first)) ?? list[0], n = LODS.indexOf(lod), level = LEVELS[lod], data = ELEMENT_LOD[el.id];
  const trade = content.disciplines.find((d) => d.id === el.trade), course = content.courses.find((c) => c.discipline === el.trade), pin = s.pins.indexOf(el.id), info = known(data.info, lod);
  return (
    <div className="bench">
      <div className="bench-bar"><strong>{s.name}</strong>
        <div className="lods" role="group" aria-label="Level of development"><span>LOD Spec:</span>{LODS.map((l) => <button key={l} type="button" aria-pressed={l === lod} onClick={() => setLod(l)}>LOD {l}</button>)}</div></div>
      <div className="bench-layers"><TradeToggles disciplines={content.disciplines} layers={layers} onChange={setLayers} /></div>
      <div className="bench-body">
        <div className="bench-canvas">
          <div className="scene-view"><Viewer scene={scene} camera="hero" layers={layers} elements={content.elements} lod={lod} pins={s.pins} pinned={el.id} selected={picked} onSelect={setPicked} label={`${s.label}, shown at LOD ${lod}`} /></div>
          <div className="readout" aria-live="polite"><strong>LOD {lod}: {level.title}</strong><dl><div><dt>ELOD, geometry</dt><dd>{level.elod}</dd></div><div><dt>ILOD, information</dt><dd>{level.ilod}</dd></div></dl></div>
        </div>
        <aside className="inspect">
          <label className="pick"><span className="sr">Choose an element</span><select value={picked ?? ''} onChange={(e) => setPicked(e.target.value || null)}><option value="">Choose an element</option>{list.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
          <span className="tag">{pin >= 0 && `${pin + 1} · `}{trade?.short}</span>
          <h3>{el.name}</h3><p>{el.summary}</p>
          <section className="lod-card" aria-live="polite">
            <div className="lod-head"><h4>ELOD {lod}: geometry</h4><span className="steps" aria-hidden="true">{LODS.map((l) => <i key={l} className={l <= lod ? 'on' : ''} />)}</span></div><p>{data.g[n]}</p>
            <div className="lod-head"><h4>ILOD {lod}: information</h4><span className="num">{info.length} {info.length === 1 ? 'field' : 'fields'}</span></div>
            {info.length ? <dl>{info.map(([l, k, v]) => <div key={k} className={l === lod ? 'new' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : <p>No data yet at this level.</p>}
            {lod === 500 && <p className="fine">Asset records are examples.</p>}
          </section>
          <details open><summary>Coordination rules</summary><ul>{el.rules.map((r) => <li key={r}>{r}</li>)}</ul></details>
          <details><summary>Final specification</summary><dl>{el.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details>
          <p className="fine">Typical teaching values. Follow your project specification and local code.</p>
          {course && <div className="rec"><strong>{course.title}</strong><a className="btn primary" href={`#/courses/${course.id}`}>Syllabus</a></div>}
        </aside>
      </div>
    </div>
  );
}
