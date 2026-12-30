import { useState } from 'react';
import { Sparkles, Telescope } from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { KpPoint } from '../lib/liveSignals';
import { AstronomyView } from './AstronomyView';
import { AstrologyView } from './AstrologyView';

interface SkyViewProps {
  ephemeris: EphemerisReport;
  kpData: KpPoint[];
  kpLive: boolean;
}

export function SkyView({ ephemeris, kpData, kpLive }: SkyViewProps) {
  const [sub, setSub] = useState<'astronomy' | 'astrology'>('astronomy');

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', alignItems: 'center' }}>
        <button
          className={`pill-btn ${sub === 'astronomy' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}
          onClick={() => setSub('astronomy')}
        >
          <Telescope size={14} /> Astronomy &amp; Space Weather
        </button>
        <button
          className={`pill-btn ${sub === 'astrology' ? 'active' : ''}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.38rem' }}
          onClick={() => setSub('astrology')}
        >
          <Sparkles size={14} /> Vedic Astrology &amp; Panchang
        </button>
      </div>
      {sub === 'astronomy' ? (
        <AstronomyView ephemeris={ephemeris} kpData={kpData} kpLive={kpLive} />
      ) : (
        <AstrologyView ephemeris={ephemeris} kpData={kpData} />
      )}
    </div>
  );
}
