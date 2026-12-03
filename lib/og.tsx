import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { FacetId } from '@/content/schema';

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Teintes des facettes en hexadécimal (jetons --f-* convertis depuis OKLCH : le moteur d'image ne lit pas OKLCH). */
export const OG_TINT: Record<FacetId, string> = {
  ia: '#d2bff8',
  architecture: '#b3d4ff',
  'back-end': '#a9e4e7',
  'front-end': '#beecc6',
  devops: '#f3e5b0',
  securite: '#f6c6a6',
};
const ORDER: FacetId[] = ['securite', 'devops', 'front-end', 'back-end', 'architecture', 'ia'];

const font = (name: string) => readFile(join(process.cwd(), 'assets/og', name));

/** Prisme hexagonal au trait, faisceau blanc entrant et six faisceaux sortants (celui de la facette, plus intense). */
function Prism({ active }: { active: FacetId | null }) {
  const cx = 300;
  const cy = 250;
  const r = 96;
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return (
    <svg width="520" height="500" viewBox="0 0 520 500" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1={cy} x2={cx - r + 6} y2={cy} stroke="#ece8e1" strokeWidth="3" />
      {ORDER.map((id, i) => {
        const y = 120 + i * 52;
        const on = active === null || active === id;
        return <line key={id} x1={cx + r - 8} y1={cy} x2="520" y2={y} stroke={OG_TINT[id]} strokeWidth={active === id ? 7 : 3} opacity={on ? 0.95 : 0.25} />;
      })}
      <polygon points={hex} fill="#0e1015" stroke="#ece8e1" strokeWidth="2" />
      <polygon points={hex} fill="none" stroke={active ? OG_TINT[active] : '#ece8e1'} strokeWidth="1" opacity="0.5" transform={`translate(${cx} ${cy}) scale(0.62) translate(${-cx} ${-cy})`} />
    </svg>
  );
}

export type OgInput = { kicker: string; title: string; subtitle: string; active: FacetId | null; footer: string };

/** Image de partage 1200 × 630 : titre en Instrument Serif italique, prisme au trait à droite. */
export async function ogImage({ kicker, title, subtitle, active, footer }: OgInput) {
  const [italic, normal] = await Promise.all([font('instrument-serif-latin-400-italic.woff'), font('instrument-serif-latin-400-normal.woff')]);
  const accent = active ? OG_TINT[active] : '#ece8e1';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#07080b', color: '#ece8e1', padding: '56px 64px', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 700 }}>
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: 3, textTransform: 'uppercase', color: accent }}>{kicker}</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: title.length > 28 ? 72 : 92, lineHeight: 1.02 }}>{title}</div>
            <div style={{ display: 'flex', fontSize: 30, lineHeight: 1.3, color: '#a9a6a0', marginTop: 24, maxWidth: 640 }}>{subtitle}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: '#8c8984' }}>{footer}</div>
        </div>
        <div style={{ display: 'flex', position: 'absolute', right: 0, top: 60 }}>
          <Prism active={active} />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Instrument Serif', data: italic, style: 'italic', weight: 400 },
        { name: 'Instrument Serif', data: normal, style: 'normal', weight: 400 },
      ],
    },
  );
}
