'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useUi } from '@/lib/store';
import { MAX_HISTORY, MAX_MESSAGE, type AssistantAction, type AssistantReply } from '@/lib/assistant/schema';
import { facetFromPath } from '@/lib/paths';
import type { AssistantData } from './types';

type Msg = { id: number; role: 'user' | 'assistant'; text: string; actions?: AssistantAction[]; followUps?: string[]; error?: boolean };
type Mode = 'loading' | 'live' | 'preset';

const THROTTLE_MS = 3000;
const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Résout une action du modèle ou d'une réponse préécrite en lien ou en commande. Une cible inconnue est ignorée. */
function resolveAction(a: AssistantAction, d: AssistantData): { label: string; href?: string; facet?: string; xray?: boolean; download?: boolean } | null {
  const L = d.labels.actions;
  switch (a.type) {
    case 'setFacet': {
      const t = a.target ? d.facets[a.target] : undefined;
      return t ? { label: L.setFacet.replace('{target}', t.label), href: t.href, facet: a.target } : null;
    }
    case 'openProject': {
      const t = a.target ? d.projects[a.target] : undefined;
      return t ? { label: L.openProject.replace('{target}', t.label), href: t.href } : null;
    }
    case 'toggleXray':
      return { label: L.toggleXray, xray: true };
    case 'offerCV':
      return { label: L.offerCV, href: d.cv, download: true };
    case 'openQuickRead':
      return { label: L.openQuickRead, href: d.quickRead };
    case 'contact':
      return { label: L.contact, href: d.contact };
  }
}

export function AssistantPanel({ data, onClose }: { data: AssistantData; onClose: () => void }) {
  const { labels: L } = data;
  const [mode, setMode] = useState<Mode>('loading');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const last = useRef(0);
  const seq = useRef(0);
  const titleId = useId();
  const setXray = useUi((s) => s.setXray);

  // Mode de ce visiteur : toute erreur vaut « préécrit », le choix le plus prudent.
  useEffect(() => {
    const ctl = new AbortController();
    fetch('/api/assistant/mode', { signal: ctl.signal, cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { mode: 'preset' }))
      .then((j: { mode?: string }) => setMode(j.mode === 'live' ? 'live' : 'preset'))
      .catch(() => {
        if (!ctl.signal.aborted) setMode('preset');
      });
    return () => ctl.abort();
  }, []);

  // Échap ferme ; sur petit écran (panneau plein écran), le focus reste dans le panneau.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab' && window.matchMedia('(max-width: 640px)').matches && root.current) {
        const items = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
        const first = items[0];
        const lastEl = items[items.length - 1];
        if (!first || !lastEl) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  const push = useCallback((m: Omit<Msg, 'id'>) => setMessages((all) => [...all, { ...m, id: ++seq.current }]), []);

  const ask = useCallback(
    async (text: string) => {
      const message = text.trim().slice(0, MAX_MESSAGE);
      if (!message || pending) return;
      const now = Date.now();
      if (now - last.current < THROTTLE_MS) {
        setWait(true);
        window.setTimeout(() => setWait(false), 2000);
        return;
      }
      last.current = now;
      push({ role: 'user', text: message });
      setDraft('');
      setPending(true);
      try {
        const history = messages
          .filter((m) => !m.error)
          .slice(-MAX_HISTORY)
          .map((m) => ({ role: m.role, text: m.text.slice(0, 1200) }));
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ locale: data.locale, facet: facetFromPath(location.pathname) ?? null, path: location.pathname, history, message }),
        });
        const reply = (await res.json()) as AssistantReply;
        if (reply.kind === 'live') push({ role: 'assistant', text: reply.text, actions: reply.actions, followUps: reply.followUps, error: !reply.known });
        else if (reply.kind === 'preset') setMode('preset');
        else push({ role: 'assistant', text: reply.text, error: true });
      } catch {
        push({ role: 'assistant', text: data.locale === 'fr' ? `Je ne peux pas répondre pour l’instant : ${data.email}` : `I can’t answer right now: ${data.email}`, error: true });
      } finally {
        setPending(false);
        input.current?.focus({ preventScroll: true });
      }
    },
    [data.email, data.locale, messages, pending, push],
  );

  const choosePreset = (id: string) => {
    const p = data.presets.find((x) => x.id === id);
    if (!p) return;
    push({ role: 'user', text: p.question });
    push({ role: 'assistant', text: p.answer, actions: p.actions });
  };

  const run = (a: { xray?: boolean; facet?: string }) => {
    if (a.xray) {
      setXray(true);
      if (window.matchMedia('(max-width: 640px)').matches) onClose();
    } else if (window.matchMedia('(max-width: 640px)').matches) onClose();
  };

  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.text));
  const remaining = data.presets.filter((p) => !asked.has(p.question));

  return (
    <div ref={root} className="assistant-panel" role="dialog" aria-labelledby={titleId}>
      <div className="assistant-head">
        <h2 id={titleId} className="mono">
          {L.title}
        </h2>
        <button type="button" className="assistant-close" onClick={onClose} aria-label={L.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      </div>

      <div ref={log} className="assistant-log" aria-live="polite" aria-relevant="additions text">
        <p className="assistant-intro">{L.intro}</p>
        {messages.map((m) => (
          <div key={m.id} className="assistant-msg" data-role={m.role} data-error={m.error || undefined}>
            <span className="mono assistant-who">{m.role === 'user' ? L.you : L.assistant}</span>
            <p>{m.text}</p>
            {m.actions && m.actions.length > 0 && (
              <div className="assistant-actions">
                {m.actions.map((a, i) => {
                  const r = resolveAction(a, data);
                  if (!r) return null;
                  return r.href ? (
                    <a
                      key={i}
                      className="assistant-action"
                      href={r.href}
                      data-facet-link={r.facet}
                      {...(r.download ? { target: '_blank', rel: 'noopener' } : {})}
                      onClick={() => run(r)}
                    >
                      {r.label}
                    </a>
                  ) : (
                    <button key={i} type="button" className="assistant-action" onClick={() => run(r)}>
                      {r.label}
                    </button>
                  );
                })}
              </div>
            )}
            {m.followUps && m.followUps.length > 0 && mode === 'live' && (
              <div className="assistant-actions">
                {m.followUps.map((f, i) => (
                  <button key={i} type="button" className="assistant-chip" onClick={() => void ask(f)} disabled={pending}>
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {pending && (
          <p className="assistant-typing mono" role="status">
            {L.thinking}
          </p>
        )}
      </div>

      <div className="assistant-foot">
        {remaining.length > 0 && (
          <div className="assistant-suggest">
            <p className="mono">{messages.length ? L.moreQuestions : L.suggested}</p>
            <div className="assistant-chips">
              {remaining.map((p) => (
                <button key={p.id} type="button" className="assistant-chip" onClick={() => choosePreset(p.id)}>
                  {p.question}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'live' ? (
          <form
            className="assistant-form"
            onSubmit={(e) => {
              e.preventDefault();
              void ask(draft);
            }}
          >
            <label className="sr-only" htmlFor={`${titleId}-q`}>
              {L.placeholder}
            </label>
            <input
              ref={input}
              id={`${titleId}-q`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_MESSAGE}
              placeholder={L.placeholder}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" disabled={pending || !draft.trim()}>
              {L.send}
            </button>
            <p className="assistant-count mono" aria-hidden="true">
              {wait ? L.wait : L.counter.replace('{n}', String(draft.length)).replace('{max}', String(MAX_MESSAGE))}
            </p>
          </form>
        ) : mode === 'preset' ? (
          <p className="assistant-mail">
            {L.presetOnly} <a href={`mailto:${data.email}`}>{data.email}</a>
          </p>
        ) : null}
      </div>
    </div>
  );
}
