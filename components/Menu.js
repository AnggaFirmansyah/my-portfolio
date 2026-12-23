'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { profile } from '../lib/content';
import { places } from '../lib/projects.js';
import { SIZE, maskData } from '../lib/terrain.js';

const icons = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6',
  projects: 'M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12ZM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  experience: 'M3 8h18v11H3zM9 8V5h6v3M3 13h18',
  skills: 'm12 3.5 2.6 5.5 6 .8-4.4 4.1 1.1 6L12 17l-5.3 2.9 1.1-6L3.4 9.8l6-.8z',
  resume: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  contact: 'M3 6h18v12H3zM3 7l9 6 9-6',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  controls: 'M3 6h18v12H3zM7 10h.01M12 10h.01M17 10h.01M8 14h8',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M5 5l14 14M19 5 5 19',
};
export const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
export const tabs = Object.keys(icons).slice(0, 8);

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const percent = (v) => `${(v / SIZE + 0.5) * 100}%`;

// The island drawn from the same data the shaders use, so it can never be out of date.
function draw(canvas) {
  const n = canvas.width, mask = maskData(n), g = canvas.getContext('2d'), image = g.createImageData(n, n);
  for (let k = 0; k < mask.length; k += 4) {
    const shore = (mask[k + 2] / 255 - 0.5) * 16;
    let c = shore < 0 ? mix([64, 190, 170], [26, 52, 104], Math.min(1, -shore / 6)) : mix(mix([255, 154, 78], [255, 196, 140], mask[k + 1] / 255), [150, 146, 38], mask[k] / 255);
    if (Math.abs(shore) < 0.5) c = [255, 240, 226];
    image.data.set([...c, 255], k);
  }
  g.putImageData(image, 0, 0);
}

function Chart({ names, car, visit }) {
  const canvas = useRef(null);
  useEffect(() => { draw(canvas.current); }, []);
  return (
    <div className="chart">
      <canvas ref={canvas} width="320" height="320" aria-hidden="true" />
      {places.map(({ id, x, z }, i) => (
        <button key={id} className="pin" style={{ left: percent(x), top: percent(z) }} onClick={() => visit(id)} title={names[id].title} aria-hidden="true" tabIndex={-1}><span>{i + 1}</span></button>
      ))}
      {car && <i className="here" style={{ left: percent(car.x), top: percent(car.z), rotate: `${180 - (car.heading * 180) / Math.PI}deg` }} />}
    </div>
  );
}

function Signal({ t }) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('');
  const load = () => fetch('/api/guestbook').then((r) => (r.ok ? r.json() : [])).then(setMessages).catch(() => {});
  useEffect(() => { load(); }, []);
  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const res = await fetch('/api/guestbook', { method: 'POST', body: JSON.stringify({ text: form.text.value }) }).catch(() => null);
    if (!res?.ok) return setStatus(t.failed);
    form.reset();
    setStatus(t.sent);
    load();
  };
  return (
    <>
      <form className="signal" onSubmit={send}>
        <input name="text" aria-label={t.hi} placeholder={t.placeholder} maxLength={60} required />
        <button className="btn">{t.send}</button>
      </form>
      <p role="status">{status}</p>
      <ul className="chips">{messages.slice(-8).reverse().map((m, i) => <li key={i + m}>{m}</li>)}</ul>
    </>
  );
}

const Choice = ({ label, options, value, onChange }) => (
  <div className="choice" role="group" aria-label={label}>
    <h3>{label}</h3>
    {options.map(([key, text]) => <button key={key} aria-pressed={key === value} onClick={() => onChange(key)}>{text}</button>)}
  </div>
);

// Touch devices embed PDFs badly or not at all, so they get a picture of the page that opens the real file.
function Paper({ file, title }) {
  return navigator.pdfViewerEnabled && !matchMedia('(pointer: coarse)').matches
    ? <iframe key={file} className="paper" src={`/cv/${file}.pdf#view=FitH&navpanes=0`} title={title} />
    : <a className="paper" href={`/cv/${file}.pdf`} target="_blank" rel="noreferrer"><img src={`/cv/${file}.webp`} alt={title} /></a>;
}

export default function Menu({ tab, setTab, t, lang, setLang, names, car, visit, close, quality, setQuality, era, setEra, flat }) {
  const root = useRef(null);
  const [file, setFile] = useState(lang);
  useEffect(() => {
    root.current.showModal(); // native: traps focus, blocks the page behind, closes on Escape
    root.current.querySelector('[aria-selected="true"]').focus();
    const ctx = gsap.context(() => gsap.from('.window', { y: 60, opacity: 0, scale: 0.94, duration: 0.45, ease: 'back.out(1.5)', clearProps: 'all' }), root);
    return () => ctx.revert();
  }, []);
  useEffect(() => {
    root.current.querySelector('.text').scrollTop = 0;
    const ctx = gsap.context(() => {
      gsap.from('.text > *', { y: 22, opacity: 0, duration: 0.35, stagger: 0.035, ease: 'power3.out', clearProps: 'all' });
      gsap.from('.scene', { scale: 1.12, opacity: 0, duration: 0.6, ease: 'power3.out', clearProps: 'all' });
      gsap.from('.pin', { scale: 0, duration: 0.45, stagger: 0.025, ease: 'back.out(2.5)', clearProps: 'scale' });
    }, root);
    return () => ctx.revert();
  }, [tab]);
  const arrows = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
    setTab(next);
    root.current.querySelector(`#tab-${next}`).focus();
  };

  const text = {
    home: () => (
      <>
        <p>{t.welcome}</p>
        <p>{t.iam[0]} <b>{profile.name}</b>{t.iam[1]} <b>{t.role}</b>.</p>
        {t.bio.map((p) => <p key={p}>{p}</p>)}
        <p>{t.explore}</p>
        <div className="links">
          <button className="btn" onClick={() => setTab('resume')}>{t.viewResume}</button>
          <button className="btn ghost" onClick={() => setTab('projects')}>{t.map}</button>
          <button className="btn ghost" onClick={() => setTab('contact')}>{t.tabs.contact}</button>
        </div>
      </>
    ),
    projects: () => (
      <>
        {flat && <p className="notice">{t.flat}</p>}
        <ol className="places">{places.map(({ id }, i) => <li key={id}><button onClick={() => visit(id)}><b>{i + 1}</b>{names[id].title}</button></li>)}</ol>
        {!flat && <div className="links"><button className="btn ghost" onClick={() => visit(null)}>{t.home}</button></div>}
      </>
    ),
    experience: () => t.jobs.map((j) => (
      <div className="job" key={j.title}>
        <h3>{j.title}</h3>
        <p className="kicker">{j.org} · {j.date}</p>
        <ul className="points">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
    )),
    skills: () => (
      <>
        {t.skills.map(([k, v]) => <div className="skill" key={k}><h3>{k}</h3><ul className="chips">{v.split(', ').map((s) => <li key={s}>{s}</li>)}</ul></div>)}
        <div className="skill"><h3>{t.awardsTitle}</h3><ul className="points">{t.awards.map((a) => <li key={a}>{a}</li>)}</ul></div>
      </>
    ),
    resume: () => (
      <>
        <p>{t.resumeNote}</p>
        <Choice label={t.version} options={Object.entries(t.cvs)} value={file} onChange={setFile} />
        <div className="links">
          <a className="btn" href={`/cv/${file}.pdf`} target="_blank" rel="noreferrer">{t.openPdf}</a>
          <a className="btn ghost" href={`/cv/${file}.pdf`} download={`CV_Angga_Firmansyah_${file.toUpperCase()}.pdf`}>{t.download}</a>
        </div>
      </>
    ),
    contact: () => (
      <>
        <p>{t.contactNote}</p>
        <div className="links">
          <a className="btn" href={`mailto:${profile.email}`}>{profile.email}</a>
          <a className="btn ghost" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
        <h3>{t.hi}</h3>
        <Signal t={t} />
      </>
    ),
    settings: () => (
      <>
        {flat && <p className="notice">{t.flat}</p>}
        <Choice label={t.graphics} options={Object.entries(t.levels)} value={quality} onChange={setQuality} />
        {!flat && <Choice label={t.time} options={t.times.map((name, i) => [i, name])} value={era} onChange={setEra} />}
        <Choice label={t.language} options={[['en', 'English'], ['id', 'Indonesia']]} value={lang} onChange={setLang} />
      </>
    ),
    controls: () => <dl className="keys">{t.keys.map(([key, what]) => <div key={key}><dt>{key.split(' ').map((k) => <kbd key={k}>{k}</kbd>)}</dt><dd>{what}</dd></div>)}</dl>,
  };

  return (
    <dialog className="menu" ref={root} onClose={close} onClick={(e) => e.target === e.currentTarget && close()} aria-labelledby="menu-title">
      <div className={`window ${tab}`}>
        <div className="tabs">
          <div role="tablist" onKeyDown={arrows}>
            {tabs.map((name) => <button key={name} id={`tab-${name}`} role="tab" aria-selected={name === tab} aria-controls="menu-text" tabIndex={name === tab ? 0 : -1} aria-label={t.tabs[name]} title={t.tabs[name]} onClick={() => setTab(name)}><Icon name={name} /></button>)}
          </div>
          <button className="exit" onClick={close} aria-label={t.close}><Icon name="close" /></button>
        </div>
        <div className="view">
          {tab === 'projects' ? <Chart names={names} car={car} visit={visit} />
            : tab === 'resume' ? <Paper file={file} title={t.cvs[file]} />
              : <img className="scene" src={`/menu/${tab}.webp`} alt="" />}
        </div>
        <div className="text" id="menu-text" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          <h2 id="menu-title">{t.titles[tab]}</h2>
          {text[tab]()}
        </div>
      </div>
    </dialog>
  );
}
