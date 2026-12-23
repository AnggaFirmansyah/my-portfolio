'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Icon } from './Menu';
import { meta } from '../lib/projects.js';

// Animated architecture diagram. A list of labels is drawn as a chain.
function Graph({ graph, label }) {
  const chain = Array.isArray(graph);
  const nodes = chain ? graph.map((name, i) => [name, 0, i]) : graph.nodes;
  const edges = chain ? graph.slice(1).map((_, i) => [i, i + 1]) : graph.edges;
  const cols = chain ? 1 : 3, W = 540, w = chain ? 260 : 160, h = 40, step = 68;
  const at = ([, c, r]) => [chain ? W / 2 : (W / cols) * (c + 0.5), 24 + r * step];
  const rows = Math.max(...nodes.map((n) => n[2])) + 1;
  return (
    <svg viewBox={`0 0 ${W} ${rows * step - 20}`} className="graph" role="img" aria-label={label}>
      {edges.map(([a, b], i) => {
        const [x1, y1] = at(nodes[a]), [x2, y2] = at(nodes[b]);
        const side = x2 > x1 ? 1 : -1, back = y2 <= y1; // loops bow out to the side
        const d = back ? `M${x1 + (side * w) / 2},${y1} C${x1 + side * (w / 2 + 60)},${y1} ${x2 + (x2 > x1 ? 0 : side * (w / 2 + 60))},${x2 > x1 ? y1 : y2} ${x2 + (x2 > x1 ? 0 : (side * w) / 2)},${x2 > x1 ? y2 + h / 2 : y2}` : `M${x1},${y1 + h / 2} C${x1},${y2 - 10} ${x2},${y1 + 30} ${x2},${y2 - h / 2}`;
        return <path key={i} d={d} />;
      })}
      {nodes.map((n) => {
        const [x, y] = at(n);
        return (
          <g key={n[0]}>
            <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="12" />
            <text x={x} y={y + 5}>{n[0]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Project({ id, p, t }) {
  const m = meta[id];
  return (
    <>
      <p className="lead">{p.summary}</p>
      {p.stats.length > 0 && <div className="stats">{p.stats.map(([n, label]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}</div>}
      {m.images && <div className="shots">{m.images.map((src) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`${p.title} screenshot`} loading="lazy" /></a>)}</div>}
      <Graph graph={m.graph} label={`${p.title} architecture`} />
      {m.bars && (
        <div className="bars">
          {m.bars.map(([name, before, after]) => (
            <div key={name}>
              <b>{name}</b>
              {[['Linear', before], ['TicketGraph', after]].map(([who, v]) => (
                <p key={who}><span>{who}</span><i><em style={{ width: `${v}%` }} /></i>{v}%</p>
              ))}
            </div>
          ))}
          <small>{p.note}</small>
        </div>
      )}
      <ul className="points">{p.points.map((point) => <li key={point}>{point}</li>)}</ul>
      <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      <div className="links">
        {m.live && <a className="btn" href={m.live} target="_blank" rel="noreferrer">{t.live} ↗</a>}
        {m.repo && <a className="btn ghost" href={m.repo} target="_blank" rel="noreferrer">GitHub ↗</a>}
      </div>
    </>
  );
}

export default function Panel({ id, t, project, close }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.focus();
    const ctx = gsap.context(() => {
      gsap.from(ref.current, { [innerWidth > 700 ? 'xPercent' : 'yPercent']: 110, duration: 0.6, ease: 'back.out(1.1)', clearProps: 'transform' });
      gsap.from('.body > *', { y: 36, opacity: 0, duration: 0.45, stagger: 0.05, delay: 0.2, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.from('.bars em', { width: 0, duration: 1, stagger: 0.08, delay: 0.7, ease: 'power3.out' });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <aside className="panel" ref={ref} tabIndex={-1} role="dialog" aria-label={project.title} style={{ '--accent': meta[id].color }}>
      <header>
        <div>
          <h2>{project.title}</h2>
          <p className="kicker">{project.kind}{project.date && ` · ${project.date}`}</p>
        </div>
        <button className="exit" onClick={close} aria-label={t.close}><Icon name="close" /></button>
      </header>
      <div className="body">
        <Project id={id} p={project} t={t} />
      </div>
    </aside>
  );
}
