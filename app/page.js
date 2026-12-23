'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import World from '../components/World';
import Panel from '../components/Panel';
import Menu, { Icon } from '../components/Menu';
import { content } from '../lib/content';
import { extra, places } from '../lib/projects.js';
import { save, saved } from '../lib/quality.js';

gsap.config({ nullTargetWarn: false }); // not every panel has charts

const keys = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ShiftLeft: 'boost', ShiftRight: 'boost' };

export default function Home() {
  const [lang, setLang] = useState('en');
  const [near, setNear] = useState(null);
  const [open, setOpen] = useState(null);
  const [menu, setMenu] = useState(null); // the open tab, or null
  const [era, setEra] = useState(0);
  const [started, setStarted] = useState(false);
  const [moved, setMoved] = useState(false);
  const [flat, setFlat] = useState(false);
  const [quality, setQuality] = useState('auto');
  const [stats, setStats] = useState(null);
  const input = useRef({ throttle: 0, steer: 0, boost: false });
  const api = useRef({});
  const now = useRef({});
  const stick = useRef(null), root = useRef(null), toast = useRef(null);
  const t = content[lang];
  now.current = { near, started, menu };

  const projectOf = (id) => {
    const base = content[lang].projects[id] ?? extra.en[id];
    return base && { ...base, ...(lang === 'id' ? extra.id[id] : null) };
  };
  const names = useMemo(() => Object.fromEntries(places.map(({ id }) => { const p = projectOf(id); return [id, { title: p?.title ?? t[id], kind: p?.kind.split(' · ')[0] ?? '' }]; })), [lang]);

  // Experience and contact have their own menu tab; everything else is a project panel.
  const show = (id) => (id === 'experience' || id === 'contact' ? setMenu(id) : setOpen(id));
  const changeEra = (i) => { setEra(i); api.current.setEra?.(i); };
  const start = () => { api.current.start?.(); setStarted(true); };

  const chooseQuality = (q) => {
    save(q);
    setQuality(q);
    if (api.current.setQuality) api.current.setQuality(q);
    else location.reload(); // the 3D world was never started
  };

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    setQuality(saved());
    if (!new URLSearchParams(location.search).has('fps')) return; // add ?fps to the address to see the meter
    const timer = setInterval(() => setStats(api.current.stats), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => { api.current.reading = !!open; }, [open]);
  useEffect(() => { api.current.paused = !!menu; }, [menu]); // no driving behind the menu, even with a key held down
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(50); // jump cuts
  }, []);
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (started) gsap.from('.bar > *', { y: -90, duration: 0.7, stagger: 0.08, delay: 0.9, ease: 'back.out(1.7)' });
      else gsap.from('.intro > *', { y: 50, opacity: 0, duration: 0.7, stagger: 0.1, delay: 0.5, ease: 'back.out(1.8)' });
    }, root);
    return () => ctx.revert();
  }, [started]);
  useEffect(() => {
    const down = new Set();
    const apply = () => {
      input.current.throttle = (down.has('up') ? 1 : 0) - (down.has('down') ? 1 : 0);
      input.current.steer = (down.has('right') ? 1 : 0) - (down.has('left') ? 1 : 0);
      input.current.boost = down.has('boost');
    };
    const onDown = (e) => {
      if (e.target.closest('input')) return;
      const k = keys[e.code], onControl = e.target.closest('button, a');
      if (e.code === 'Escape') setOpen(null);
      if (!now.current.started) { if (k || (e.code === 'Enter' && !onControl)) start(); }
      else if (e.code === 'Enter' && !onControl && !now.current.menu && now.current.near) show(now.current.near);
      if (e.ctrlKey || e.metaKey || now.current.menu) return;
      if (e.code === 'KeyR' && now.current.started) api.current.go?.(null);
      if (e.code === 'KeyM' && now.current.started) setMenu('projects');
      if (!k) return;
      e.preventDefault();
      setMoved(true);
      down.add(k); apply();
    };
    const onUp = (e) => { down.delete(keys[e.code]); apply(); };
    const stop = () => { down.clear(); apply(); };
    addEventListener('keydown', onDown);
    addEventListener('keyup', onUp);
    addEventListener('blur', stop);
    return () => { removeEventListener('keydown', onDown); removeEventListener('keyup', onUp); removeEventListener('blur', stop); };
  }, []);

  // Touch joystick: up/down is throttle, left/right steers.
  const drag = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect(), clamp = (v) => Math.max(-1, Math.min(1, v));
    const x = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2.6)), y = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2.6));
    input.current.steer = x;
    input.current.throttle = -y;
    stick.current.style.translate = `${x * 34}px ${y * 34}px`;
    setMoved(true);
  };
  const release = () => { input.current.steer = input.current.throttle = 0; stick.current.style.translate = '0px 0px'; };

  const onNear = (id) => { setNear(id); if (!id) setOpen(null); };
  const onGoal = () => gsap.timeline().fromTo(toast.current, { scale: 0, rotate: -14, autoAlpha: 1 }, { scale: 1, rotate: -4, duration: 0.6, ease: 'elastic.out(1, 0.5)' }).to(toast.current, { scale: 0, autoAlpha: 0, duration: 0.3, delay: 0.9, ease: 'back.in(2)' });
  const visit = (id) => {
    setMenu(null); setOpen(null); setStarted(true);
    if (id) setMoved(true);
    if (api.current.go) api.current.go(id, () => show(id));
    else show(id);
  };

  return (
    <main ref={root} className={open ? 'reading' : ''}>
      <World input={input} api={api} names={names} onNear={onNear} onGoal={onGoal} onFlat={() => { setFlat(true); setStarted(true); setMoved(true); setMenu('projects'); }} />
      {stats && <output className="meter">{stats.fps} fps · {t.levels[stats.level]} · {stats.width}×{stats.height}</output>}

      {!started && (
        <div className="intro">
          <h1>Angga Firmansyah</h1>
          <p>{t.role}</p>
          <button className="btn big" onClick={start}>{t.start}</button>
        </div>
      )}

      {started && (
        <header className="bar" hidden={!!menu}>
          <p className="name"><b>Angga Firmansyah</b><span>{t.role}</span></p>
          <button className="btn" onClick={() => setMenu('home')} aria-haspopup="dialog"><Icon name="menu" /><span>{t.menu}</span></button>
          <button className="btn ghost" onClick={() => setMenu('projects')} aria-haspopup="dialog"><Icon name="projects" /><span>{t.map}</span></button>
          <button className="btn ghost" onClick={() => setMenu('resume')} aria-haspopup="dialog"><Icon name="resume" /><span>{t.tabs.resume}</span></button>
        </header>
      )}

      {started && !moved && !open && !menu && <p className="hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {t.drive}</p>}
      {near && !open && !menu && <button className="btn big enter" key={near} onClick={() => show(near)}><kbd>Enter</kbd><span>{names[near].title}</span></button>}
      <p className="toast" ref={toast} role="status">{t.goal}</p>
      {menu && <Menu tab={menu} setTab={setMenu} t={t} lang={lang} setLang={setLang} names={names} car={api.current.car} visit={visit} close={() => setMenu(null)} quality={quality} setQuality={chooseQuality} era={era} setEra={changeEra} flat={flat} />}
      {open && <Panel key={open} id={open} t={t} project={projectOf(open)} close={() => setOpen(null)} />}

      {started && (
        <div className="pad" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} aria-hidden="true">
          <i ref={stick} />
        </div>
      )}
    </main>
  );
}
