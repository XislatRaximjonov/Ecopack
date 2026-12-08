'use client';
import { useTranslations } from 'next-intl';
import { usePerf, useTier } from '@/lib/perf/usePerf';
import type { ChapterId } from '@/lib/story/chapterIds';

const INK = '#0E2A2E';
const ACC = '#1F9D63';
const PANEL = '#DFF1F0';
const ROAD = '#C9E6E3';
const LINE = '#8CCFC9';

function Truck({ x, cab = LINE, body = '#fff', label }: { x: number; cab?: string; body?: string; label?: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="70" width="100" height="46" rx="4" fill={body} stroke={INK} strokeWidth="2" />
      <rect x="100" y="80" width="30" height="36" rx="4" fill={cab} stroke={INK} strokeWidth="2" />
      <circle cx="22" cy="120" r="8" fill={INK} />
      <circle cx="115" cy="120" r="8" fill={INK} />
      {label && (
        <text x="50" y="97" textAnchor="middle" fontSize="10" fontWeight="800" fill={body === '#fff' ? INK : '#fff'}>{label}</text>
      )}
    </g>
  );
}

const Bag = ({ x, y, s = 1, logo }: { x: number; y: number; s?: number; logo?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 h26 l4 22 q25 14 50 0 l4 -22 h26 l5 105 q-60 10 -120 0 z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    {logo && <rect x="25" y="50" width="60" height="28" rx="6" fill={ACC} />}
  </g>
);

const SCENES: Record<ChapterId, React.ReactNode> = {
  intro: (
    <>
      <rect y="122" width="330" height="16" fill={ROAD} />
      <rect x="240" y="50" width="80" height="72" fill="#fff" stroke={LINE} strokeWidth="2" />
      <Truck x={40} label="GRANULA" />
      <path d="M185 98 H228" stroke={ACC} strokeWidth="2.5" strokeDasharray="5 6" />
    </>
  ),
  quality: (
    <>
      <rect x="70" y="45" width="56" height="74" rx="12" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="92" cy="85" r="4" fill={LINE} />
      <circle cx="105" cy="94" r="4" fill={LINE} />
      <path d="M215 30 l34 12 v25 c0 20 -14 34 -34 40 c-20 -6 -34 -20 -34 -40 v-25 z" fill={ACC} />
      <path d="M200 68 l10 10 l19 -22" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  production: (
    <>
      <path d="M60 30 h50 l-10 40 h-30 z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M85 70 V95 C85 110 110 112 150 108 H250" fill="none" stroke={LINE} strokeWidth="10" strokeLinecap="round" />
      <circle cx="270" cy="100" r="26" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="270" cy="100" r="9" fill={ROAD} stroke={INK} strokeWidth="2" />
    </>
  ),
  cutting: (
    <>
      <rect x="30" y="60" width="150" height="40" fill="#fff" stroke={LINE} strokeWidth="2" />
      <path d="M105 30 V120" stroke={INK} strokeWidth="2" strokeDasharray="4 4" />
      <Bag x={210} y={30} s={0.8} />
    </>
  ),
  logo: (
    <>
      <rect x="120" y="8" width="110" height="14" rx="4" fill={INK} />
      <Bag x={115} y={30} logo />
    </>
  ),
  products: (
    <>
      <Bag x={30} y={45} s={0.6} logo />
      <Bag x={125} y={35} s={0.7} logo />
      <rect x="240" y="60" width="60" height="60" rx="4" fill="#fff" stroke={INK} strokeWidth="2" />
    </>
  ),
  eco: (
    <>
      <path d="M120 75 a45 45 0 0 1 78 -30" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round" />
      <path d="M210 75 a45 45 0 0 1 -78 30" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round" />
      <path d="M190 32 l12 13 l-17 5" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M140 118 l-12 -13 l17 -5" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <text x="165" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>PE</text>
    </>
  ),
  closing: (
    <>
      <rect y="122" width="330" height="16" fill={ROAD} />
      <rect x="10" y="50" width="70" height="72" fill="#fff" stroke={LINE} strokeWidth="2" />
      <Truck x={140} body={ACC} cab="#fff" label="EcoPack" />
    </>
  ),
};

/** Shown only on devices where 3D is off (no WebGL, reduced motion, weak GPU, or 3D failed). */
export function StaticIllustration({ chapter }: { chapter: ChapterId }) {
  const tier = useTier();
  const detected = usePerf((s) => s.detected);
  const t = useTranslations('illustrations');
  if (!detected || tier !== 'static') return null;
  return (
    <svg viewBox="0 0 330 150" role="img" aria-label={t(chapter)} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 14, background: PANEL }} fontFamily="inherit">
      {SCENES[chapter]}
    </svg>
  );
}
