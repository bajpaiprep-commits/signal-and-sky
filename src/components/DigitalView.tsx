import { useState } from 'react';
import { ExternalLink, MessageSquare, ArrowUpRight, Radio } from 'lucide-react';
import { DEC_2026_AI_RELEASES, DIGITAL_PRODUCT_IDEAS } from '../data/forecastData';
import type { AiHeadline, LiveAiStory } from '../lib/liveSignals';

interface DigitalViewProps {
  aiStories: LiveAiStory[];
  aiLive: boolean;
  aiHeadlines: AiHeadline[];
}

const EFFORTS = ['All', 'Weekend', '1–2 Weeks', 'Month'] as const;
const CATEGORIES = ['All', 'AI Agents', 'Compliance', 'Cyber Safety', 'DevTools', 'Consumer'] as const;

export function DigitalView({ aiStories, aiLive, aiHeadlines }: DigitalViewProps) {
  const [effort, setEffort] = useState<(typeof EFFORTS)[number]>('All');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [showAllAi, setShowAllAi] = useState(false);

  const filteredIdeas = DIGITAL_PRODUCT_IDEAS.filter((idea) => {
    const matchEffort = effort === 'All' || idea.effort === effort;
    const matchCat = category === 'All' || idea.category === category;
    return matchEffort && matchCat;
  });

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">AI &amp; DIGITAL ECOSYSTEM · DECEMBER 2026</div>
        <h1>Actionable AI releases, policy shifts &amp; products worth building now</h1>
        <p className="hero-lead">
          Instead of centering stock-market headlines, this view translates live AI model launches, regulatory changes (like India’s Jan 1 digital rules and MeitY’s Dec 24 AI paper), and developer discussions into concrete weekend MVPs.
        </p>
      </section>

      {/* Digital Product Ideas */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Digital Products You Can Build</h2>
            <p className="section-desc">Filtered by effort and category. Each idea includes a fast validation test before writing heavy code.</p>
          </div>
          <span className="badge badge-gold">{filteredIdeas.length} of {DIGITAL_PRODUCT_IDEAS.length} ideas</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1rem', justifyContent: 'space-between' }}>
          <div className="filter-row">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={`pill-btn ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="filter-row">
            {EFFORTS.map((e) => (
              <button
                key={e}
                className={`seg-btn ${effort === e ? 'active' : ''}`}
                onClick={() => setEffort(e)}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {filteredIdeas.map((idea) => (
            <article className="card" key={idea.id}>
              <div className="card-meta">
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-blue">{idea.category}</span>
                  <span className="badge badge-muted">{idea.effort}</span>
                </div>
                <span className="mono" style={{ color: 'var(--gold-ink)' }}>Signal {idea.signalStrength}/100</span>
              </div>
              <h3>{idea.title}</h3>
              <div className="prob-bar-wrap">
                <div className="prob-track">
                  <div className="prob-fill teal" style={{ width: `${idea.signalStrength}%` }} />
                </div>
              </div>
              <div className="kv-list">
                <div className="kv-item"><strong>Trigger:</strong> {idea.trigger}</div>
                <div className="kv-item"><strong>Target user:</strong> {idea.targetUser}</div>
                <div className="kv-item"><strong>MVP scope:</strong> {idea.mvpScope}</div>
                <div className="kv-item"><strong>Cheap validation:</strong> {idea.validationTest}</div>
                <div className="kv-item"><strong>Monetization:</strong> {idea.monetization}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Complete AI Press & arXiv Headlines (refreshed every 4h by GitHub Actions) */}
      {aiHeadlines.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>Daily AI Industry Headlines ({aiHeadlines.length} items · TechCrunch · Verge · WIRED · MIT · Ars · Bleeping · arXiv)</h2>
              <p className="section-desc">Refreshed automatically every 4 hours by GitHub Actions so no major AI launch, security breach, or paper is missed.</p>
            </div>
            <span className="status-chip live">
              <Radio size={12} /> 4H AI RSS
            </span>
          </div>
          <div className="grid-3">
            {aiHeadlines.slice(0, showAllAi ? aiHeadlines.length : 15).map((h, i) => (
              <a
                key={i}
                href={h.url}
                target="_blank"
                rel="noreferrer"
                className="card"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="card-meta">
                  <span className="badge badge-blue">{h.source || 'AI Press'}</span>
                  <span className="mono">{h.pubDate ? h.pubDate.slice(0, 16) : 'Recent'}</span>
                </div>
                <h3 style={{ fontSize: '0.94rem', display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                  <span>{h.title}</span>
                  <ArrowUpRight size={15} style={{ flexShrink: 0, color: 'var(--gold-ink)' }} />
                </h3>
              </a>
            ))}
          </div>
          {aiHeadlines.length > 15 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.85rem' }}>
              <button className="seg-btn active" onClick={() => setShowAllAi((v) => !v)}>
                {showAllAi ? 'Show Top 15' : `Show All ${aiHeadlines.length} AI Headlines`}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Live HN AI Pulse */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Live AI Ecosystem Pulse</h2>
            <p className="section-desc">
              {aiLive
                ? 'Fetched live from Hacker News Algolia API (CORS-friendly, no API key required).'
                : 'Showing verified December 2026 snapshot (live API unreachable in this environment).'}
            </p>
          </div>
          <span className={`status-chip ${aiLive ? 'live' : 'warn'}`}>
            <Radio size={12} /> {aiLive ? 'LIVE HN FEED' : 'VERIFIED SNAPSHOT'}
          </span>
        </div>

        <div className="grid-2">
          {aiStories.map((story) => (
            <a
              key={story.id}
              href={story.url}
              target="_blank"
              rel="noreferrer"
              className="card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="card-meta">
                <span className="mono">{story.points} pts</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                  <MessageSquare size={12} /> {story.comments}
                </span>
              </div>
              <h3 style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span>{story.title}</span>
                <ArrowUpRight size={16} style={{ flexShrink: 0, color: 'var(--gold-ink)' }} />
              </h3>
            </a>
          ))}
        </div>
      </section>

      {/* Dec 2026 AI Model Releases Table */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>December 2026 AI Model &amp; Policy Radar</h2>
            <p className="section-desc">Verified release timeline through 27 Dec 2026 plus the upcoming 31 Dec Copilot Fusion pricing shift.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Vendor &amp; Launch</th>
                <th>Type</th>
                <th>Summary</th>
                <th>Builder Takeaway</th>
              </tr>
            </thead>
            <tbody>
              {DEC_2026_AI_RELEASES.map((item, idx) => (
                <tr key={idx}>
                  <td className="mono" style={{ whiteSpace: 'nowrap' }}>{item.date}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>{item.model}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{item.vendor}</div>
                  </td>
                  <td>
                    <span className={`badge ${item.category === 'Policy' ? 'badge-coral' : item.category === 'Pricing' ? 'badge-amber' : item.category === 'Open Weights' ? 'badge-teal' : 'badge-blue'}`}>
                      {item.category}
                    </span>
                  </td>
                  <td style={{ maxWidth: '340px' }}>{item.summary}</td>
                  <td style={{ maxWidth: '280px' }}>
                    {item.builderTakeaway}{' '}
                    <a href={item.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Source for ${item.model}`}>
                      <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
