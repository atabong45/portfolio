import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Experience from './scene/Experience';
import Sections from './ui/Sections';
import Loader from './ui/Loader';
import ProjectSheet from './ui/ProjectSheet';
import Assistant from './ui/Assistant';
import { scramble } from './ui/scramble';
import { store, measure } from './store';
import { ui, profile, bySlug, projects } from './content';

const GamesDialog = lazy(() => import('../games/GamesDialog'));

gsap.registerPlugin(ScrollTrigger);

const navItems = [
  { id: 'hero', href: '#top' },
  { id: 'void', href: '#void' },
  { id: 'journey', href: '#journey' },
  { id: 'work', href: '#work' },
  { id: 'stack', href: '#stack' },
  { id: 'method', href: '#method' },
  { id: 'contact', href: '#contact' },
];
const navIds = navItems.map(n => n.id);

function Fallback() {
  return <div className="no-webgl" aria-hidden="true" />;
}

// Some browsers (old devices, locked-down machines) have no WebGL: the page must still work.
const hasWebGL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
})();

// If the 3D scene fails for any reason, keep the text layer and show the still background.
class SceneGuard extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.warn('[scene]', error); this.props.onFail?.(); }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [active, setActive] = useState('hero');
  const [lang, setLang] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem('lang')) || 'fr');
  const [games, setGames] = useState({ loaded: false, open: false });
  const [detail, setDetail] = useState(null); // slug of the project shown in the case panel
  const [aiOpen, setAiOpen] = useState(false);
  const t = ui[lang];
  const onDone = useCallback(() => setEntered(true), []);
  useEffect(() => { if (!hasWebGL) setReady(true); }, []);

  // Smooth scroll + page progress + section ranges for the camera.
  useEffect(() => {
    let lenis = null, tick = null;
    if (!store.reduced) {
      lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = t => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenis.stop(); // held until the loader lifts
    }
    window.__lenis = lenis;

    ScrollTrigger.addEventListener('refresh', measure);
    const bar = document.querySelector('.progress i'), top = document.querySelector('.totop');
    const whole = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => {
      store.progress = self.progress;
      if (bar) bar.style.transform = `scaleX(${self.progress})`;
      if (top) top.classList.toggle('show', self.progress > 0.04);
    } });

    // Each section: scramble its titles on entry, keep the nav in sync.
    const triggers = [...document.querySelectorAll('[data-section]')].map(el => ScrollTrigger.create({
      trigger: el, start: 'top 60%', end: 'bottom 40%',
      onToggle: self => {
        if (!self.isActive) return;
        const id = el.dataset.section;
        const nav = id.startsWith('work') || id === 'archive' ? 'work' : id === 'core' ? 'method' : id;
        if (navIds.includes(nav)) setActive(nav);
        if (!store.reduced) el.querySelectorAll('[data-scramble]').forEach(s => scramble(s));
      },
    }));

    // Manifesto lines take turns; the core's two phrases swap halfway.
    const lines = gsap.utils.toArray('.void .line');
    const voidTl = gsap.timeline({ scrollTrigger: { trigger: '.void', start: 'top top', end: 'bottom bottom', scrub: true } });
    lines.forEach((l, i) => {
      voidTl.fromTo(l, { opacity: 0, y: 40, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5 }, i)
        .to(l, { opacity: 0, y: -40, filter: 'blur(8px)', duration: 0.5 }, i + 0.7);
    });
    const coreTl = gsap.timeline({ scrollTrigger: { trigger: '.core', start: 'top top', end: 'bottom bottom', scrub: true } });
    coreTl.fromTo('.core [data-phase="0"]', { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0.35)
      .fromTo('.core [data-phase="1"]', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.55);
    // Method steps light up in time with the ring of crystals in the scene.
    const steps = gsap.utils.toArray('.method .step');
    const methodSt = ScrollTrigger.create({
      trigger: '.method', start: 'top top', end: 'bottom bottom',
      onUpdate: self => {
        const lit = self.progress * 6.6;
        steps.forEach((el, i) => { el.classList.toggle('on', lit > i + 0.2); el.classList.toggle('now', lit > i + 0.2 && lit <= i + 1.2); });
      },
    });
    gsap.utils.toArray('.work .card').forEach(c => {
      gsap.fromTo(c, { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: c.closest('.sec'), start: 'top 70%', end: 'top 20%', scrub: true } });
    });

    // Rows of the path and skills chapters rise in as they arrive; skill bars fill once.
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.fromTo(el, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    gsap.utils.toArray('.sk-track b').forEach(b => {
      gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.out', transformOrigin: '0 50%', scrollTrigger: { trigger: b, start: 'top 94%', once: true } });
    });

    const onMove = e => {
      store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    ScrollTrigger.refresh();

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      ScrollTrigger.removeEventListener('refresh', measure);
      whole.kill(); methodSt.kill(); triggers.forEach(t => t.kill()); voidTl.kill(); coreTl.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);

  // When the frost lifts: release scrolling and scramble the hero in.
  useEffect(() => {
    if (!entered) return;
    window.__lenis?.start();
    if (!store.reduced) document.querySelectorAll('.hero [data-scramble]').forEach((s, i) => setTimeout(() => scramble(s, { duration: 1100 }), i * 150));
  }, [entered]);

  // Language: remember it, set <html lang> and the tab title, re-measure the page (text lengths change).
  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lang, t]);

  // The arcade and the project case are modals: freeze the smooth scroll behind them.
  const modal = games.open || detail !== null;
  useEffect(() => {
    if (!entered) return;
    if (modal) window.__lenis?.stop(); else window.__lenis?.start();
  }, [modal, entered]);

  const scrollToEl = (el, done) => {
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { duration: 2.2, onComplete: done });
    else { el.scrollIntoView(); done?.(); }
  };
  const go = (e, href) => {
    const el = document.querySelector(href);
    if (!el) return;
    e.preventDefault();
    scrollToEl(el);
  };
  const closeDetail = useCallback(() => setDetail(null), []);

  // What the assistant's buttons do: travel through the world to the right place.
  const onAction = useCallback(a => {
    if (store.small) setAiOpen(false);
    const to = sel => scrollToEl(document.querySelector(sel));
    switch (a.type) {
      case 'openProject': {
        if (!a.target || !bySlug[a.target]) return;
        const featured = projects.some(p => p.slug === a.target);
        if (featured) scrollToEl(document.getElementById(`project-${a.target}`), () => setDetail(a.target));
        else setDetail(a.target);
        return;
      }
      case 'setFacet': {
        const el = document.getElementById(`facet-${a.target}`) ?? document.getElementById('stack');
        scrollToEl(el, () => { el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2400); });
        return;
      }
      case 'showPath': return to('#journey');
      case 'showMethod': return to('#method');
      case 'contact': return to('#contact');
      case 'offerCV': {
        const link = document.createElement('a');
        link.href = profile.cv[lang];
        link.download = '';
        document.body.appendChild(link);
        link.click();
        link.remove();
        return;
      }
      default:
    }
  }, [lang]);

  return (
    <>
      <div className="stage" aria-hidden="true">
        {!hasWebGL ? <Fallback /> : (
        <SceneGuard onFail={() => setReady(true)}>
        <Canvas
          dpr={[1, store.small ? 1.5 : 1.75]}
          camera={{ position: [0, 0.3, 7.5], fov: store.small ? 62 : 45, near: 0.1, far: 140 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          fallback={<Fallback />}
          onCreated={() => requestAnimationFrame(() => setReady(true))}
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
        </SceneGuard>
        )}
      </div>

      <header className="nav">
        <a className="logo" href="#top" onClick={e => go(e, '#top')}>ATABONG</a>
        <nav aria-label="Sections">
          <ol>
            {navItems.map(n => (
              <li key={n.id}>
                <a href={n.href} onClick={e => go(e, n.href)} aria-current={active === n.id ? 'step' : undefined}>
                  <i aria-hidden="true" /><span>{t.nav[n.id]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="tools">
          <button type="button" className="talk" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}>
            {lang === 'fr' ? 'EN' : 'FR'}
          </button>
          <button type="button" className="talk talk-ai" onClick={() => setAiOpen(o => !o)} aria-expanded={aiOpen} aria-controls="ai-panel">
            <i aria-hidden="true" />IA
          </button>
          <button type="button" className="talk talk-games" onClick={() => setGames({ loaded: true, open: true })}>{t.games}</button>
          <a className="talk talk-cv" href={profile.cv[lang]} download>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
            {t.cv}
          </a>
        </div>
      </header>

      <div className="progress" aria-hidden="true"><i /></div>
      <button type="button" className="totop" aria-label={t.top} onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0 }))}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
      </button>

      <Sections t={t} lang={lang} onOpen={setDetail} />
      <ProjectSheet slug={detail} t={t} lang={lang} onClose={closeDetail} />
      {entered && <Assistant t={t} lang={lang} open={aiOpen} setOpen={setAiOpen} onAction={onAction} section={active} />}
      <Loader ready={ready} onDone={onDone} caption={t.loaderCap} />
      {games.loaded && (
        <Suspense fallback={null}>
          <GamesDialog open={games.open} onOpenChange={o => setGames(g => ({ ...g, open: o }))} lang={lang} />
        </Suspense>
      )}
    </>
  );
}
