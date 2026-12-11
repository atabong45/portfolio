// The DOM layer over the 3D scene. Tall sections with sticky content: while a section scrolls,
// its text stays on screen and the camera travels through the matching part of the world.
import { useState } from 'react';
import {
  L, projects, archive, profile, facets, whiteLight, method, timeline, management, contact, shotOf, statusLabel,
  levelLabel, levelWidth, bySlug,
} from '../content';

const pad = n => String(n).padStart(2, '0');
const year = new Date().getFullYear();

function Scr({ as: Tag = 'span', text, ...rest }) {
  return <Tag data-scramble data-text={text} {...rest}>{text}</Tag>;
}

function ContactForm({ t }) {
  const [state, setState] = useState('idle'); // idle | sending | ok | fail
  const submit = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, subject: `Portfolio : message de ${data.name}`, access_key: contact.web3formsKey }),
      });
      const out = await res.json();
      if (out.success) { setState('ok'); form.reset(); } else setState('fail');
    } catch {
      setState('fail');
    }
  };
  return (
    <form onSubmit={submit}>
      <label className="vh" htmlFor="c-name">{t.name}</label>
      <input id="c-name" name="name" placeholder={t.name} autoComplete="name" required disabled={state === 'sending'} />
      <label className="vh" htmlFor="c-mail">{t.email}</label>
      <input id="c-mail" name="email" type="email" placeholder={t.email} autoComplete="email" required disabled={state === 'sending'} />
      <label className="vh" htmlFor="c-msg">{t.message}</label>
      <textarea id="c-msg" name="message" placeholder={t.message} rows={4} required disabled={state === 'sending'} />
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? `${t.sending}...` : `${t.send} →`}</button>
      <p className={`status ${state}`} role="status" aria-live="polite">{state === 'ok' ? t.ok : state === 'fail' ? t.fail : ''}</p>
    </form>
  );
}

function ProjectCard({ p, i, n, t, lang, onOpen }) {
  const shot = shotOf(p);
  const demo = p.links.demo;
  const code = p.links.code?.[0];
  return (
    <article className="card">
      <p className="cap"><span>{pad(i + 1)} / {pad(n)}</span><span>{L(statusLabel[p.status], lang)}{p.period ? ` · ${p.period}` : ''}</span></p>
      {shot && <img className="shot" src={shot} alt={L(p.media?.[0]?.alt, lang)} loading="lazy" decoding="async" />}
      <Scr as="h2" text={L(p.title, lang)} />
      <p className="what">{p.stack.slice(0, 6).join(' · ')}</p>
      <p>{L(p.oneLiner, lang)}</p>
      {p.keyFigures.length > 0 && (
        <ul className="figs">
          {p.keyFigures.slice(0, 3).map(f => (
            <li key={f.value + L(f.label, 'fr')}><b>{f.value}</b><span>{L(f.label, lang)}</span></li>
          ))}
        </ul>
      )}
      <p className="links">
        <button type="button" className="more as-link" onClick={() => onOpen(p.slug)}>{t.readMore} →</button>
        {demo && <a className="more" href={demo} target="_blank" rel="noopener noreferrer">{t.demo} ↗</a>}
        {code && <a className="more" href={code} target="_blank" rel="noopener noreferrer">{t.code} ↗</a>}
      </p>
    </article>
  );
}

export default function Sections({ t, lang, onOpen }) {
  const n = projects.length;
  const proofOf = slug => bySlug[slug];
  return (
    <main className="layer">
      <section className="sec hero" data-section="hero" id="top">
        <div className="sticky">
          <Scr as="p" className="cap" text={t.heroCap} />
          <h1 className="hero-title">
            <Scr text={t.heroTitle[0]} />
            <Scr text={t.heroTitle[1]} />
          </h1>
          <div className="hero-foot">
            <div>
              <p className="lede">{L(profile.hook, lang)}</p>
              <ul className="proofs">
                {whiteLight.proofs.map(f => (
                  <li key={f.value}><b>{f.value}</b><span>{L(f.label, lang)}</span></li>
                ))}
              </ul>
            </div>
            <div className="hero-links">
              <a className="more" href="#work">{t.explore} →</a>
              <a className="cue" href="#void"><i aria-hidden="true" />{t.descend}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec void" data-section="void" id="void">
        <div className="sticky center">
          {t.voidLines.map((parts, i) => (
            <p className="line" key={i}>
              {parts.map((p, j) => (j % 2 ? <em key={j}>{p}</em> : p))}
            </p>
          ))}
          <p className="void-about">{L(profile.summary, lang)}</p>
        </div>
      </section>

      <section className="sec page journey" data-section="journey" id="journey">
        <div className="page-in">
          <div className="flow">
            <p className="cap"><span>{t.pathCap}</span><span>01 / 03</span></p>
            <Scr as="h2" className="pg-title" text={t.experience} />
            {timeline.experience.map(x => (
              <article className="row reveal" key={x.org + x.period}>
                <p className="when">{x.period}</p>
                <div>
                  <h3>{L(x.role, lang)}</h3>
                  <p className="org">{x.org}{x.place && <span>{L(x.place, lang)}</span>}</p>
                  <ul>{x.points.map(p => <li key={L(p, 'fr')}>{L(p, lang)}</li>)}</ul>
                </div>
              </article>
            ))}
            <p className="cap gap"><span>{t.pathCap}</span><span>02 / 03</span></p>
            <Scr as="h2" className="pg-title" text={t.education} />
            {timeline.education.map(x => (
              <article className="row reveal" key={x.period}>
                <p className="when">{x.period}</p>
                <div>
                  <h3>{L(x.title, lang)}</h3>
                  <p className="org">{x.place}</p>
                  {x.note && <p className="txt">{L(x.note, lang)}</p>}
                </div>
              </article>
            ))}
            <p className="cap gap"><span>{t.pathCap}</span><span>03 / 03</span></p>
            <Scr as="h2" className="pg-title" text={t.publications} />
            {timeline.publications.map(x => (
              <article className="row reveal" key={L(x.title, 'fr')}>
                <p className="when">2026</p>
                <div>
                  <h3>{L(x.title, lang)}</h3>
                  <p className="txt">{L(x.status, lang)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div id="work">
        {projects.map((p, i) => (
          <section key={p.slug} className={`sec work ${i % 2 === 0 ? 'right' : 'left'}`} data-section={`work-${i}`} id={`project-${p.slug}`}>
            <div className="sticky">
              <ProjectCard p={p} i={i} n={n} t={t} lang={lang} onOpen={onOpen} />
            </div>
          </section>
        ))}
      </div>

      <section className="sec page archive" data-section="archive" id="archive">
        <div className="page-in">
          <div className="flow">
            <p className="cap"><span>{t.archiveCap}</span><span>{pad(archive.length)}</span></p>
            <Scr as="h2" className="pg-title" text={t.archiveTitle} />
            <ul className="arch">
              {archive.map(p => (
                <li key={p.slug} className="reveal">
                  <button type="button" onClick={() => onOpen(p.slug)}>
                    <span className="arch-t">{L(p.title, lang)}</span>
                    <span className="arch-d">{L(p.oneLiner, lang)}</span>
                    <span className="arch-s">{p.stack.slice(0, 4).join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec page stack" data-section="stack" id="stack">
        <div className="page-in right">
          <div className="flow wide">
            <p className="cap"><span>{t.skillsCap}</span><span>{pad(facets.length)}</span></p>
            <Scr as="h2" className="pg-title" text={t.skills} />
            <ul className="skills">
              {facets.map(f => (
                <li key={f.id} className="reveal" id={`facet-${f.id}`}>
                  <span className="sk-name">{L(f.label, lang)}</span>
                  <span className="sk-lvl">{L(levelLabel[f.level], lang)}</span>
                  <span className="sk-cat">{L(f.subtitle, lang)}</span>
                  <i className="sk-track" aria-hidden="true"><b style={{ width: `${levelWidth[f.level]}%` }} /></i>
                  <span className="sk-tools">{f.tools.slice(0, 7).join(' · ')}</span>
                </li>
              ))}
            </ul>

            <p className="cap gap"><span>{t.mgmtCap}</span><span>{pad(management.length)}</span></p>
            <Scr as="h2" className="pg-title" text={t.mgmt} />
            <div className="mgmt">
              {management.map(g => (
                <div key={L(g.title, 'fr')} className="reveal">
                  <h3>{L(g.title, lang)}</h3>
                  <ul className="techs">{g.items.map(x => <li key={L(x, 'fr')}>{L(x, lang)}</li>)}</ul>
                </div>
              ))}
              <div className="reveal">
                <h3>{t.languages}</h3>
                <ul className="techs">{profile.languages.map(x => <li key={L(x, 'fr')}>{L(x, lang)}</li>)}</ul>
              </div>
            </div>

            <p className="cap gap"><span>{t.certsCap}</span><span>{pad(timeline.certifications.length)}</span></p>
            <Scr as="h2" className="pg-title" text={t.certs} />
            {timeline.certifications.map(c => (
              <article className="row cert reveal" key={c.title}>
                <p className="when">{c.year}</p>
                <div>
                  <h3>{c.title}</h3>
                  <p className="org">{c.issuer}</p>
                  <a className="more" href={c.verify} target="_blank" rel="noopener noreferrer">{t.viewCert} ↗</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec method" data-section="method" id="method">
        <div className="sticky">
          <div className="method-head">
            <Scr as="p" className="cap" text={t.methodCap} />
            <h2 className="pg-title">{t.methodTitle}</h2>
          </div>
          <ol className="steps">
            {method.map((s, i) => {
              const proj = proofOf(s.proof.project);
              return (
                <li key={s.id} className="step" data-step={i}>
                  <span className="step-n">{pad(i + 1)}</span>
                  <h3>{L(s.title, lang)}</h3>
                  <p>{L(s.text, lang)}</p>
                  <p className="step-proof">
                    <span>{t.proof}</span>
                    {proj ? <button type="button" className="as-link" onClick={() => onOpen(proj.slug)}>{L(s.proof.text, lang)}</button> : L(s.proof.text, lang)}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="sec core" data-section="core" id="core">
        <div className="sticky center">
          <p className="big" data-phase="0"><Scr text={t.coreA} /></p>
          <p className="big" data-phase="1"><Scr text={t.coreB} /></p>
          <p className="cap core-cap">{t.coreCap}</p>
        </div>
      </section>

      <section className="sec contact" data-section="contact" id="contact">
        <div className="contact-in">
          <div className="glass">
            <div className="contact-top">
              <picture>
                <source type="image/avif" srcSet={`${profile.photo.base}-480.avif`} />
                <img className="portrait" src={`${profile.photo.base}-480.webp`} alt={L(profile.photo.alt, lang)} width="96" height="96" loading="lazy" decoding="async" />
              </picture>
              <div>
                <Scr as="p" className="cap" text={t.contactCap} />
                <p className="avail">{L(profile.availability, lang)} · {L(profile.location, lang)}</p>
              </div>
            </div>
            <h2>{t.contactTitle[0]}<em>{t.contactTitle[1]}</em></h2>
            <a className="mail" href={`mailto:${contact.email}`}>{contact.email}</a>
            <ContactForm t={t} />
            <ul className="reach">
              <li><span>{t.whatsapp}</span><a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{contact.phone}</a></li>
              <li><span>{t.phone}</span><a href={contact.phoneHref}>{contact.phone}</a></li>
              <li><span>GitHub</span><a href={contact.github.href} target="_blank" rel="noopener noreferrer">{contact.github.label}</a></li>
            </ul>
            <p className="cap foot"><span>© {year} {profile.name}. {t.rights}.</span><a href={profile.cv[lang]} download>{t.cv} →</a></p>
          </div>
        </div>
      </section>
    </main>
  );
}
