# Signal & Sky

**Daily AI, Digital Ecosystem, Astronomy, Vedic Panchang & Open-Audit Forecast**

Built after auditing [`world-forecast-six.vercel.app`](https://world-forecast-six.vercel.app/#/daily) (which froze on **20 Dec 2026** and suffered stale countdowns + HTTP 403 source blocks). Signal & Sky fixes those gaps while shifting the core focus from stock markets to **AI launches, digital product ideas, real-time astronomy, and astrology**.

## Key Features
- **Live Pure-JS Ephemeris (`astronomy-engine`)**: Real-time geocentric planetary positions (Tropical & Lahiri Sidereal), retrograde detection, Moon phase/illumination, sunrise/sunset, moonrise/moonset, and an interactive **SVG Zodiac & Aspect Wheel** for any date and city.
- **Vedic Panchang & Western Aspects**: Local Tithi, Paksha, Nakshatra (with Pada), Yoga, Karana, Abhijit Muhurta, Rahu Kaal, verified Drik Panchang Dec 28–29 overlays, exact Western planetary aspects, and persistent **12-sign guidance**.
- **Multi-Factor Readiness Score**: Interactive sliders transparently blending Sky/Panchang Rhythm, Space Weather Calm, AI & Builder Momentum, Regulatory Clarity, and Optional Markets.
- **AI & Builders Hub**: December 2026 AI release radar (Claude Opus/Sonnet 5.6, GPT-6.3 Astra, GPT-Ada, Gemini Helium, Mistral 5, MeitY AI paper, Copilot Fusion pricing shift), live **Hacker News Algolia AI feed**, and filterable digital product opportunities with cheap validation tests.
- **Live NOAA SWPC Space Weather**: Direct fetch of planetary Kp forecast with graceful fallback to verified Dec 27–29, 2026 data.
- **Open Audit & Brier Lab**: Independent verification ledger of `world-forecast-six.vercel.app` (7 hits, 2 source-blocked true calls, 1 surprise miss), Recharts track record & calibration charts, pre-registered Dec 29–31 predictions, and an interactive Brier score calculator.
- **Daily Refresh Workflow**: Includes [`.github/workflows/daily-signal-refresh.yml`](.github/workflows/daily-signal-refresh.yml) running daily at `03:30 UTC` (`09:00 IST`).
- **Self-Hosted Typography & Theme**: Bundled `@fontsource/inter` and `@fontsource/space-grotesk` (zero external font errors) plus Dark Observatory / Light Alabaster theme toggle.

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Notes
Astronomical coordinates, rise/set times, and NOAA Kp values are computed/observed physical measurements. Astrological Panchang and zodiac themes are presented transparently as traditional symbolic frameworks for reflection, not certainties or financial advice.
