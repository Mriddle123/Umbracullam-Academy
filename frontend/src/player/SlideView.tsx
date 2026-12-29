import { useEffect, useState, type ReactNode } from 'react';
import type { ElementInfo, Slide } from '../types';
import { asset } from '../lib/env';
import { Viewer } from '../viewer/Viewer';
import { CalcView } from './Calcs';
import { Drawing } from './Drawings';
import { PanZoom } from './PanZoom';
import { SectionDrawing } from './SectionDrawing';
import { latest } from './timeline';

interface Props { slide: Slide; step: number; elements: ElementInfo[]; thumb?: boolean; layers?: string[] | null; explode?: number | null; selected?: string | null; onSelect?: (id: string | null) => void }
const Steps = ({ slide, step }: { slide: Slide; step: number }) => (
  <ul className="s-steps">{slide.steps.map((s, i) => <li key={i} className={`build ${i < step ? 'on' : ''} ${i === step - 1 ? 'now' : ''} ${s.reveal ? 'reveal' : ''}`} aria-hidden={i >= step}>{s.text}</li>)}</ul>
);
/** Shows media/<slide id>.jpg beside the built-in visual when the academy has added its own photo or screenshot. */
function OwnPhoto({ id }: { id: string }) {
  const [ok, setOk] = useState(false), [open, setOpen] = useState(false), src = `media/${id}.jpg`;
  useEffect(() => { setOk(false); setOpen(false); const i = new Image(); i.onload = () => setOk(true); i.src = src; return () => { i.onload = null; }; }, [src]);
  return ok ? <div className="own-photo">{open && <img src={src} alt="Site photo or software screenshot added by the academy" />}<button type="button" aria-pressed={open} onClick={() => setOpen(!open)}>{open ? 'Back to model' : 'Photo'}</button></div> : null;
}
/** Draws one 16:9 slide at a given build step. Sizes use container units, so it scales to any width. */
export function SlideView({ slide, step, elements, thumb = false, layers, explode, selected, onSelect }: Props) {
  const v = slide.visual, done = step >= slide.steps.length, cur = step > 0 ? slide.steps[step - 1] : undefined, up = Math.max(0, ...slide.steps.slice(0, step).map((s) => s.upto ?? 0));
  let visual: ReactNode = null;
  if (v.type === 'cover' || v.type === 'scene') {
    const camera = latest(slide.steps, step, 'camera') ?? v.camera;
    visual = thumb ? <img src={asset(`fallback/${v.scene}-${v.camera}.jpg`)} alt="" loading="lazy" /> : (
      <Viewer scene={v.scene} camera={camera} layers={layers ?? latest(slide.steps, step, 'layers') ?? v.layers} show={latest(slide.steps, step, 'show') ?? v.show} hide={latest(slide.steps, step, 'hide') ?? v.hide}
        explode={explode ?? latest(slide.steps, step, 'explode') ?? v.explode ?? 0} focus={cur ? cur.focus : v.focus} callouts={cur?.callouts} elements={elements} selected={selected} onSelect={onSelect} wheel label={`Interactive 3D model for “${slide.title}”`} />);
  } else if (v.type === 'table') visual = (
    <div className="s-table"><table><thead><tr>{v.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{v.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={/^[\d+]/.test(c) ? 'num' : ''}>{c}</td>)}</tr>)}</tbody></table></div>);
  else if (v.type === 'flow') visual = <ol className="s-flow">{v.nodes.map(([a, b], i) => <li key={i} className={i < step ? 'on' : ''}><b className="num">{i + 1}</b><strong>{a}</strong><span>{b}</span></li>)}</ol>;
  else if (v.type === 'question') visual = <div className="s-question"><p>{v.question}</p><ol>{v.options.map((o, i) => <li key={i} className={step > 0 ? (i === v.answer ? 'right' : 'wrong') : ''}><b>{'ABCD'[i]}</b>{o}</li>)}</ol></div>;
  else if (v.type === 'calc') visual = <CalcView name={v.name} />;
  else if (v.type === 'drawing') visual = <Drawing name={v.name} upto={up} label={`Drawing for “${slide.title}”`} />;
  else if (v.type === 'compare') visual = <div className="s-compare"><figure><PanZoom><Drawing name={v.name} upto={up} label={v.left} /></PanZoom><figcaption>{v.left}</figcaption></figure><figure>{thumb ? <img src={asset(`fallback/${v.scene}-${v.camera}.jpg`)} alt="" loading="lazy" /> : <Viewer scene={v.scene} camera={latest(slide.steps, step, 'camera') ?? v.camera} layers={layers ?? v.layers} show={latest(slide.steps, step, 'show')} hide={latest(slide.steps, step, 'hide')} callouts={cur?.callouts} elements={elements} selected={selected} onSelect={onSelect} wheel label={v.right} />}<figcaption>{v.right}</figcaption></figure></div>;
  else visual = <SectionDrawing upto={Math.max(0, ...slide.steps.slice(0, step).map((s) => s.upto ?? 0))} />;
  const flat = !thumb && !['cover', 'scene', 'calc', 'compare'].includes(v.type);
  return (
    <div className={`slide k-${v.type}`}>
      <div className="s-text"><h2>{slide.title}</h2><Steps slide={slide} step={step} />{slide.ref && <p className="s-ref"><b>Reference</b>{slide.ref}</p>}</div>
      <div className="s-visual">{flat ? <PanZoom>{visual}</PanZoom> : visual}{!thumb && <OwnPhoto id={slide.id} />}</div>
      {slide.takeaway && <p className={`s-take build ${done ? 'on' : ''}`}>{slide.takeaway}</p>}
    </div>
  );
}
