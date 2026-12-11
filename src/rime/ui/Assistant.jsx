// The AI assistant, dressed for the frozen world: a glowing orb in the corner opens a frosted
// "transmission" panel. Its answers can move the camera (open a project, show the path, etc.).
import { useEffect, useRef, useState } from 'react';
import { L, presets, bySlug, facets } from '../content';

const MAX_MESSAGE = 500;
const facetName = (id, lang) => L(facets.find(f => f.id === id)?.label, lang);

function actionLabel(a, t, lang) {
  if (a.type === 'openProject' && a.target && bySlug[a.target]) return `${t.aiGo.openProject} : ${L(bySlug[a.target].title, lang)}`;
  if (a.type === 'setFacet' && a.target) return `${t.aiGo.setFacet} : ${facetName(a.target, lang)}`;
  return t.aiGo[a.type] ?? a.type;
}

export default function Assistant({ t, lang, open, setOpen, onAction, section }) {
  const [mode, setMode] = useState(null); // null (unknown) | 'live' | 'preset'
  const [log, setLog] = useState([]); // { role: 'user' | 'assistant', text, actions?, followUps?, kind? }
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef(null);
  const input = useRef(null);

  // Ask the server once whether free questions are allowed for this visitor.
  useEffect(() => {
    if (!open || mode) return;
    let off = false;
    fetch('/api/assistant-mode', { headers: { Accept: 'application/json' } })
      .then(r => (r.ok ? r.json() : { mode: 'preset' }))
      .then(d => { if (!off) setMode(d.mode === 'live' ? 'live' : 'preset'); })
      .catch(() => { if (!off) setMode('preset'); });
    return () => { off = true; };
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const id = setTimeout(() => input.current?.focus(), 250);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(id); };
  }, [open, setOpen]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [log, busy]);

  const askPreset = p => {
    setLog(l => [...l, { role: 'user', text: L(p.question, lang) }, { role: 'assistant', text: L(p.answer, lang), actions: p.actions }]);
  };

  const ask = async text => {
    const message = text.trim().slice(0, MAX_MESSAGE);
    if (!message || busy) return;
    const history = log.filter(m => m.kind !== 'note').slice(-6).map(m => ({ role: m.role, text: m.text.slice(0, 1200) }));
    setLog(l => [...l, { role: 'user', text: message }]);
    setDraft('');
    setBusy(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ locale: lang, facet: null, path: `#${section}`, history, message }),
      });
      const reply = await res.json();
      if (reply.kind === 'live') {
        setLog(l => [...l, { role: 'assistant', text: reply.text, actions: reply.actions, followUps: reply.followUps }]);
      } else if (reply.kind === 'preset') {
        setMode('preset');
        setLog(l => [...l, { role: 'assistant', kind: 'note', text: t.aiPresetNote }]);
      } else {
        setLog(l => [...l, { role: 'assistant', kind: 'note', text: reply.text || t.aiError }]);
      }
    } catch {
      setLog(l => [...l, { role: 'assistant', kind: 'note', text: t.aiError }]);
    } finally {
      setBusy(false);
    }
  };

  const asked = new Set(log.filter(m => m.role === 'user').map(m => m.text));
  const remaining = presets.filter(p => !asked.has(L(p.question, lang)));

  return (
    <>
      <button
        type="button"
        className={`orb ${open ? 'is-open' : ''}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="ai-panel"
        aria-label={t.ai}
      >
        <span className="orb-core" aria-hidden="true" />
        <span className="orb-ring" aria-hidden="true" />
        <span className="orb-label">{t.ai}</span>
      </button>

      <section id="ai-panel" className={`ai ${open ? 'open' : ''}`} role="dialog" aria-modal="false" aria-labelledby="ai-title" aria-hidden={!open} data-lenis-prevent>
        <header className="ai-head">
          <div>
            <p className="cap"><span className={`ai-dot ${mode === 'live' ? 'live' : ''}`} aria-hidden="true" />{mode === 'live' ? 'Gemini' : t.aiSuggested}</p>
            <h2 id="ai-title">{t.aiTitle}</h2>
          </div>
          <button type="button" className="ai-x" onClick={() => setOpen(false)} aria-label={t.close}>×</button>
        </header>

        <div className="ai-log" ref={list} aria-live="polite">
          <p className="msg assistant intro">{t.aiSub}</p>
          {log.map((m, i) => (
            <div key={i} className={`msg ${m.role} ${m.kind ?? ''}`}>
              <p>{m.text}</p>
              {m.actions?.length > 0 && (
                <div className="ai-acts">
                  {m.actions.map((a, j) => (
                    <button key={j} type="button" onClick={() => onAction(a)}>{actionLabel(a, t, lang)} →</button>
                  ))}
                </div>
              )}
              {mode === 'live' && m.followUps?.length > 0 && i === log.length - 1 && (
                <div className="ai-chips">
                  {m.followUps.map(f => <button key={f} type="button" onClick={() => ask(f)}>{f}</button>)}
                </div>
              )}
            </div>
          ))}
          {busy && <p className="msg assistant thinking"><span>{t.aiThinking}</span><i /><i /><i /></p>}
        </div>

        {remaining.length > 0 && (
          <div className="ai-chips presets">
            {remaining.slice(0, mode === 'live' ? 3 : 9).map(p => (
              <button key={p.id} type="button" onClick={() => askPreset(p)}>{L(p.question, lang)}</button>
            ))}
          </div>
        )}

        {mode === 'live' && (
          <form className="ai-form" onSubmit={e => { e.preventDefault(); ask(draft); }}>
            <label className="vh" htmlFor="ai-input">{t.aiPlaceholder}</label>
            <input
              id="ai-input"
              ref={input}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              placeholder={t.aiPlaceholder}
              maxLength={MAX_MESSAGE}
              autoComplete="off"
              disabled={busy}
            />
            <button type="submit" disabled={busy || !draft.trim()} aria-label={t.aiSend}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
        )}
        <p className="ai-foot">{t.aiDisclaimer}</p>
      </section>
    </>
  );
}
