import type { ReactNode } from 'react';
import type { ElementInfo, Slide } from '../types';
import { asset } from '../lib/env';
import { Viewer } from '../viewer/Viewer';
import { PanZoom } from './PanZoom';
import { SectionDrawing } from './SectionDrawing';
import { latest } from './timeline';

interface Props { slide: Slide; step: number; elements: ElementInfo[]; thumb?: boolean; layers?: string[] | null; selected?: string | null; onSelect?: (id: string | null) => void }
const Steps = ({ slide, step }: { slide: Slide; step: number }) => (
  <ul className="s-steps">{slide.steps.map((s, i) => <li key={i} className={`build ${i < step ? 'on' : ''} ${i === step - 1 ? 'now' : ''} ${s.reveal ? 'reveal' : ''}`} aria-hidden={i >= step}>{s.text}</li>)}</ul>
);
/** Draws one 16:9 slide at a given build step. Sizes use container units, so it scales to any width. */
export function SlideView({ slide, step, elements, thumb = false, layers, selected, onSelect }: Props) {
  const v = slide.visual, done = step >= slide.steps.length, cur = step > 0 ? slide.steps[step - 1] : undefined;
  let visual: ReactNode = null;
  if (v.type === 'cover' || v.type === 'scene') {
    const camera = latest(slide.steps, step, 'camera') ?? v.camera;
    visual = thumb ? <img src={asset(`fallback/${v.scene}-${v.camera}.jpg`)} alt="" loading="lazy" /> : (
      <Viewer scene={v.scene} camera={camera} layers={layers ?? latest(slide.steps, step, 'layers') ?? v.layers} show={latest(slide.steps, step, 'show') ?? v.show} hide={latest(slide.steps, step, 'hide') ?? v.hide}
        focus={cur ? cur.focus : v.focus} callouts={cur?.callouts} elements={elements} selected={selected} onSelect={onSelect} wheel label={`Interactive 3D model for “${slide.title}”`} />);
  } else if (v.type === 'table') visual = (
    <div className="s-table"><table><thead><tr>{v.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{v.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={/^[\d+]/.test(c) ? 'num' : ''}>{c}</td>)}</tr>)}</tbody></table></div>);
  else if (v.type === 'flow') visual = <ol className="s-flow">{v.nodes.map(([a, b], i) => <li key={i} className={i < step ? 'on' : ''}><b className="num">{i + 1}</b><strong>{a}</strong><span>{b}</span></li>)}</ol>;
  else if (v.type === 'question') visual = <div className="s-question"><p>{v.question}</p><ol>{v.options.map((o, i) => <li key={i} className={step > 0 ? (i === v.answer ? 'right' : 'wrong') : ''}><b>{'ABCD'[i]}</b>{o}</li>)}</ol></div>;
  else visual = <SectionDrawing upto={Math.max(0, ...slide.steps.slice(0, step).map((s) => s.upto ?? 0))} />;
  const flat = !thumb && v.type !== 'cover' && v.type !== 'scene';
  return (
    <div className={`slide k-${v.type}`}>
      <div className="s-text"><h2>{slide.title}</h2><Steps slide={slide} step={step} /></div>
      <div className="s-visual">{flat ? <PanZoom>{visual}</PanZoom> : visual}</div>
      {slide.takeaway && <p className={`s-take build ${done ? 'on' : ''}`}>{slide.takeaway}</p>}
    </div>
  );
}
