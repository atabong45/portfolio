'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useState, type ReactNode } from 'react';
import type { FacetId } from '@/content/schema';
import { useUi } from '@/lib/store';
import type { PrismFacet } from './PrismScene';
import { PrismSvg } from './PrismSvg';

// Le lot 3D (three + R3F + shaders) n'est jamais dans le JS initial : chargé à la demande, niveau « complet » seulement.
const PrismScene = dynamic(() => import('./PrismScene'), { ssr: false });

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = {
  facets: PrismFacet[];
  active: FacetId | null;
  onSelect: (id: FacetId) => void;
  caption: string;
};

export function PrismStage({ facets, active, onSelect, caption }: Props) {
  const tier = useUi((s) => s.tier);
  const downgrade = useUi((s) => s.downgrade);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Le texte d'abord : la scène n'est demandée qu'une fois le navigateur inactif.
  useEffect(() => {
    if (tier !== 'c' || load3d) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setLoad3d(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setLoad3d(true), 600);
    return () => window.clearTimeout(id);
  }, [tier, load3d]);

  if (tier === 't') return null;
  const show3d = tier === 'c' && load3d;
  const shown = show3d && ready;

  return (
    <>
      <PrismSvg facets={facets} active={active} onSelect={onSelect} hidden={shown} />
      {show3d && (
        <SceneBoundary onError={downgrade}>
          <div style={{ position: 'absolute', inset: 0, opacity: shown ? 1 : 0, transition: 'opacity 0.8s ease' }}>
            <PrismScene
              facets={facets}
              active={active}
              onSelect={onSelect}
              onReady={() => setReady(true)}
              onDecline={downgrade}
              reducedMotion={reducedMotion}
            />
          </div>
        </SceneBoundary>
      )}
      <p className="stage-caption mono" aria-hidden="true">
        {caption}
      </p>
    </>
  );
}
