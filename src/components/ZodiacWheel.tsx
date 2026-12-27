import { useState } from 'react';
import { SIGN_SYMBOLS, TROPICAL_SIGNS, VEDIC_RASHIS, type AspectEvent, type PlanetSnapshot, formatDeg } from '../lib/ephemeris';

interface ZodiacWheelProps {
  planets: PlanetSnapshot[];
  aspects: AspectEvent[];
  mode: 'tropical' | 'sidereal';
}

const CX = 200;
const CY = 200;
const R_OUTER = 186;
const R_SIGN = 152;
const R_PLANET = 122;
const R_INNER = 96;

function polar(angleDeg: number, radius: number) {
  // Place 0° Aries at 9 o'clock (180° SVG), moving counter-clockwise as in classic astrolabe wheels
  const rad = ((180 - angleDeg) * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

export function ZodiacWheel({ planets, aspects, mode }: ZodiacWheelProps) {
  const [selectedKey, setSelectedKey] = useState<string>('sun');

  const getLon = (p: PlanetSnapshot) => (mode === 'tropical' ? p.tropicalLon : p.siderealLon);

  // Offset overlapping planet glyphs slightly inward so labels never collide
  const placed = (() => {
    const sorted = [...planets].sort((a, b) => getLon(a) - getLon(b));
    const rings: number[] = [];
    return sorted.map((p, i) => {
      const lon = getLon(p);
      let ring = 0;
      for (let j = Math.max(0, i - 3); j < i; j++) {
        const prevLon = getLon(sorted[j]);
        const diff = Math.min(Math.abs(lon - prevLon), 360 - Math.abs(lon - prevLon));
        if (diff < 12 && rings[j] === ring) {
          ring = (ring + 1) % 3;
        }
      }
      rings[i] = ring;
      const radius = R_PLANET - ring * 20;
      const pos = polar(lon, radius);
      const inner = polar(lon, R_INNER);
      return { p, lon, pos, inner, radius };
    });
  })();

  const selectedPlanet = planets.find((p) => p.key === selectedKey) ?? planets[0];
  const posByName = new Map(placed.map((item) => [item.p.name, item.inner]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={`${mode === 'tropical' ? 'Tropical' : 'Sidereal Lahiri'} planetary zodiac wheel`}
        style={{ width: '100%', maxWidth: '390px', height: 'auto', margin: '0 auto', display: 'block' }}
      >
        <circle cx={CX} cy={CY} r={R_OUTER} fill="var(--bg-elevated)" stroke="var(--line-strong)" strokeWidth="1.2" />
        <circle cx={CX} cy={CY} r={R_SIGN} fill="none" stroke="var(--line)" strokeWidth="1" />
        <circle cx={CX} cy={CY} r={R_INNER} fill="var(--surface)" stroke="var(--line)" strokeWidth="1" />

        {/* 12 Zodiac segments */}
        {Array.from({ length: 12 }).map((_, i) => {
          const start = i * 30;
          const mid = start + 15;
          const p1 = polar(start, R_OUTER);
          const p2 = polar(start, R_INNER);
          const sym = polar(mid, (R_OUTER + R_SIGN) / 2);
          return (
            <g key={i}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="var(--line)" strokeWidth="1" />
              <text
                x={sym.x}
                y={sym.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--gold-ink)"
                fontSize="14"
                fontWeight="600"
              >
                {SIGN_SYMBOLS[i]}
              </text>
            </g>
          );
        })}

        {/* Aspect chords */}
        {aspects.slice(0, 8).map((asp, idx) => {
          const a = posByName.get(asp.planetA);
          const b = posByName.get(asp.planetB);
          if (!a || !b) return null;
          const stroke =
            asp.tone === 'harmonic'
              ? 'var(--teal)'
              : asp.tone === 'dynamic'
                ? 'var(--coral)'
                : 'var(--blue)';
          const highlighted =
            selectedPlanet && (asp.planetA === selectedPlanet.name || asp.planetB === selectedPlanet.name);
          return (
            <line
              key={idx}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={stroke}
              strokeWidth={highlighted ? 1.8 : 0.9}
              strokeOpacity={highlighted ? 0.9 : 0.34}
              strokeDasharray={asp.aspectName === 'Semi-sextile' ? '3 3' : undefined}
            />
          );
        })}

        {/* Planet markers */}
        {placed.map(({ p, pos }) => {
          const isSelected = p.key === selectedKey;
          return (
            <g
              key={p.key}
              onClick={() => setSelectedKey(p.key)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isSelected ? 12 : 9.5}
                fill={isSelected ? 'var(--gold)' : 'var(--surface-2)'}
                stroke={isSelected ? 'var(--text)' : p.color}
                strokeWidth={isSelected ? 1.6 : 1.2}
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isSelected ? '#0b1220' : p.color}
                fontSize="11"
                fontWeight="700"
              >
                {p.glyph}
              </text>
            </g>
          );
        })}

        {/* Center label */}
        <text x={CX} y={CY - 8} textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-mono)">
          {mode === 'tropical' ? 'TROPICAL' : 'SIDEREAL'}
        </text>
        <text x={CX} y={CY + 8} textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="600">
          Geocentric
        </text>
      </svg>

      {selectedPlanet && (
        <div className="callout info" style={{ padding: '0.68rem 0.9rem', fontSize: '0.8rem' }}>
          <div>
            <div className="callout-title">
              {selectedPlanet.glyph} {selectedPlanet.name}{' '}
              {selectedPlanet.retrograde && <span className="badge badge-coral">Retrograde</span>}
            </div>
            <div>
              {mode === 'tropical'
                ? `${TROPICAL_SIGNS[selectedPlanet.tropicalSignIdx]} ${formatDeg(selectedPlanet.tropicalDeg)}`
                : `${VEDIC_RASHIS[selectedPlanet.siderealSignIdx]} ${formatDeg(selectedPlanet.siderealDeg)}`}
              {' · '}
              <span className="mono">{selectedPlanet.speedDegPerDay >= 0 ? '+' : ''}{selectedPlanet.speedDegPerDay.toFixed(2)}°/day</span>
              {selectedPlanet.distanceAU !== null && selectedPlanet.key !== 'sun' && (
                <> · {selectedPlanet.distanceAU.toFixed(2)} AU</>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
