// A project's full case, in a frosted panel over the scene. Opened from a card, the archive,
// the method chapter or the assistant.
import { useEffect, useRef } from 'react';
import { L, bySlug, statusLabel, shotOf } from '../content';

export default function ProjectSheet({ slug, t, lang, onClose }) {
  const p = slug ? bySlug[slug] : null;
  const panel = useRef(null);
  const last = useRef(null);

  useEffect(() => {
    if (!p) return;
    last.current = document.activeElement;
    panel.current?.focus();
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      last.current?.focus?.();
    };
  }, [p, onClose]);

  if (!p) return null;
  const shot = shotOf(p);
  const sections = [
    ['problem', p.body.problem],
    ['work', p.body.work],
    ['results', p.body.results],
    ['limits', p.body.limits],
  ].filter(([, v]) => v);

  return (
    <div className="sheet-wrap" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <article className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={panel} tabIndex={-1} data-lenis-prevent>
        <button type="button" className="sheet-x" onClick={onClose} aria-label={t.close}>×</button>
        <p className="cap"><span>{L(statusLabel[p.status], lang)}{p.period ? ` · ${p.period}` : ''}</span></p>
        <h2 id="sheet-title">{L(p.title, lang)}</h2>
        <p className="sheet-lede">{L(p.oneLiner, lang)}</p>
        {shot && <img className="sheet-shot" src={shot} alt={L(p.media?.[0]?.alt, lang)} loading="lazy" decoding="async" />}
        <dl className="sheet-meta">
          <div><dt>{t.role}</dt><dd>{L(p.role, lang)}</dd></div>
          {p.team && <div><dt>{t.team}</dt><dd>{L(p.team, lang)}</dd></div>}
        </dl>
        {p.keyFigures.length > 0 && (
          <ul className="figs big">
            {p.keyFigures.map(f => <li key={f.value + L(f.label, 'fr')}><b>{f.value}</b><span>{L(f.label, lang)}</span></li>)}
          </ul>
        )}
        {sections.map(([k, v]) => (
          <section key={k} className="sheet-sec">
            <h3>{t[k]}</h3>
            <p>{L(v, lang)}</p>
          </section>
        ))}
        {p.decisions.length > 0 && (
          <section className="sheet-sec">
            <h3>{t.decisions}</h3>
            <ul className="dec">
              {p.decisions.map(d => (
                <li key={L(d.title, 'fr')}>
                  <b>{L(d.title, lang)}</b>
                  <span>{L(d.choice, lang)}</span>
                  <i>{L(d.why, lang)}</i>
                </li>
              ))}
            </ul>
          </section>
        )}
        {p.layers.length > 0 && (
          <section className="sheet-sec">
            <h3>{t.layers}</h3>
            <ul className="layers">
              {p.layers.map(l => (
                <li key={l.id + L(l.title, 'fr')}>
                  <span>{L(l.title, lang)}</span>
                  <span>{l.components.map(c => L(c.name, lang)).join(' · ')}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ul className="techs">{p.stack.map(s => <li key={s}>{s}</li>)}</ul>
        {(p.links.demo || p.links.code?.length) && (
          <p className="links sheet-links">
            {p.links.demo && <a className="more" href={p.links.demo} target="_blank" rel="noopener noreferrer">{t.demo} ↗</a>}
            {p.links.code?.map((c, i) => (
              <a key={c} className="more" href={c} target="_blank" rel="noopener noreferrer">{t.code}{p.links.code.length > 1 ? ` ${i + 1}` : ''} ↗</a>
            ))}
          </p>
        )}
      </article>
    </div>
  );
}
