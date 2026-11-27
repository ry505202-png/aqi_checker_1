# SaafHawa — Winter Smog & Urban Air Quality Assistant

A zero-runtime-dependency, GenAI-enhanced web application that helps Indian households, commuters, schools, and housing societies respond to winter smog with tailored routines, indoor air fixes, conservative impact figures, and an automatic deterministic fallback.

---

## 1. Chosen Vertical & Problem Solved

**Vertical:** Urban environmental resilience & household/community air-quality decision support (calibrated to India's CPCB NAQI scale).

During winter thermal inversions, North Indian cities and urban corridors frequently reach **Poor to Severe** AQI (`201–500+`). Standard public alerts tell residents to _"stay indoors"_ without practical, budget-aware actions matched to how a family commutes, cooks, ventilates their home, or protects children, elderly members, and people with asthma.

**SaafHawa** converts a quick 3-step profile (and optional city AQI auto-lookup) into prioritized actions across **Daily Routine**, **Indoor Air Quality**, and **Sustainable Alternatives**, backed by transparent conservative impact ranges and an optional grounded GenAI Q&A assistant.

---

## 2. Architecture Overview

Detailed layer boundaries and end-to-end sequences live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). At a glance:

```text
Browser (src/ui/)
  |-- GET /api/aqi?city=... --------------------------+
  |-- POST /api/plan, POST /api/ask ------------------+
  v                                                   v
Server Edge (src/server/)                       Open-Meteo APIs
  main.js -> app.js -> errorHandler.js          (geocoding + pm2_5/pm10)
  -> router.js (CORS, rate limit, body cap)           ^
  -> requestValidator.js                              | (server-side proxy only,
  |                                                   |  5s timeout, 15m TTL cache)
  +--> Services (src/services/) ----------------------+
  |      aqiService.js, httpClient.js, llmClient.js -----> Gemini API (optional)
  |                                                          |
  +--> Pure Logic & Catalog (src/logic/ + src/data/)         v (timeout/missing key/
         aqiBands.js, cpcbAqi.js, validator.js,        Rule-Based Fallback
         recommend.js, actions.js (20 actions)         (always verified catalog data)
```

---

## 3. Folder & File Responsibilities

```text
.
├── .editorconfig                    # UTF-8, LF, 2-space indentation, final newline
├── .env.example                     # Documents PORT, AQI_CACHE_TTL_MINUTES, LOG_LEVEL, LLM_API_KEY, LLM_MODEL
├── .github/workflows/ci.yml         # Runs npm ci && npm run check on push/PR to main
├── .gitignore                       # Excludes node_modules/, .env, coverage/, logs, IDE files
├── .prettierrc.json                 # Single quotes, semicolons, printWidth 100
├── SECURITY.md                      # Vulnerability reporting, CSP/header policy, dependency hygiene
├── docs/
│   └── ARCHITECTURE.md              # Layer rules, request lifecycle, LLM & fallback data flows
├── eslint.config.mjs                # Strict ESLint flat config (complexity <= 8, max-lines <= 25, max-params <= 3)
├── jsconfig.json                    # Strict TypeScript checkJs configuration (no build step)
├── package.json                     # Exact pinned devDependencies & lint/format/typecheck/test/check scripts
├── src/
│   ├── errors.js                    # AppError, ValidationError, UpstreamError, RateLimitError
│   ├── logger.js                    # Level-filtered JSON logger (stdout/stderr) with PII scrubbing
│   ├── node.d.ts                    # Minimal ambient Node declarations for tsc --noEmit
│   ├── types.js                     # Shared JSDoc @typedef contracts
│   ├── config/
│   │   ├── constants.js             # CPCB breakpoints, scoring weights, HTTP statuses, log levels
│   │   └── appConfig.js             # Env parsing/validation (parseRuntimeConfig, getRuntimeConfig)
│   ├── data/
│   │   └── actions.js               # Curated 20-action catalog (ACTIONS_CATALOG) & getActionById()
│   ├── logic/
│   │   ├── aqiBands.js              # 6 India CPCB NAQI categories & getBand(aqi)
│   │   ├── cpcbAqi.js               # CPCB PM2.5/PM10 linear-interpolation & max-sub-index AQI
│   │   ├── validator.js             # Input normalization, control-char stripping & conflict detection
│   │   └── recommend.js             # Eligibility gates, scoring weights & top-3 per-category ranker
│   ├── services/
│   │   ├── httpClient.js            # Shared AbortController timeout, retry, and host-allowlist fetch client
│   │   ├── aqiService.js            # Server-side Open-Meteo proxy, disambiguation & 15-min cache
│   │   └── llmClient.js             # Gemini proxy, prompt-delimiter escaping, output guardrails & fallback
│   ├── server/
│   │   ├── main.js                  # Fail-fast env startup check & process safety handlers
│   │   ├── app.js                   # HTTP server DI factory (createApp)
│   │   ├── errorHandler.js          # Central error-mapping middleware (no stack traces or secrets leaked)
│   │   ├── router.js                # /api/* dispatch & ETag/304 static file serving
│   │   ├── requestValidator.js      # Strict schemas for POST /api/plan & POST /api/ask
│   │   └── security.js              # Security headers, restricted CORS, rate limiter, JSON cap & symptom triage
│   └── ui/
│       ├── index.html               # Accessible semantic 3-step form, city AQI lookup & Q&A panel
│       ├── styles.css               # WCAG AA contrast palettes, 44px touch targets, visible focus, reduced motion
│       ├── constants.js             # DOM IDs, presets, validation bounds, translation bindings
│       ├── helpers.js               # Pure browser-free UI helpers (sanitization, validation, formatting)
│       ├── i18n.js                  # Synchronized English ('en') and Hindi ('hi') string dictionaries
│       ├── render.js                # Safe DOM rendering using textContent & createElement only
│       └── app.js                   # UI state, keyboard navigation, debounced checks & /api/* calls
└── tests/
    ├── fixtures/                    # Shared contexts, HTTP/Open-Meteo mocks, logger & Gemini fixtures
    ├── a11y.test.js                 # Skip link, heading order, labels, ARIA live, focus, 44px & contrast checks
    ├── actions.test.js              # Catalog schema completeness & getActionById checks
    ├── aqiBands.test.js             # CPCB band boundaries, >500 flag & invalid input tests
    ├── aqiService.test.js           # Open-Meteo lookup, disambiguation, TTL cache, eviction & httpClient tests
    ├── cpcbAqi.test.js              # PM2.5/PM10 CPCB breakpoints, max rule & edge-case caps
    ├── errorsAndLogger.test.js      # Error classes, errorHandler, logger scrubbing & fail-fast startup tests
    ├── init.test.js                 # Folder layout, zero circular deps, pinned versions & env config tests
    ├── llmClient.test.js            # Prompt escaping, JSON/number/medical validation, retry & fallback tests
    ├── recommend.test.js            # Persona ranking, conflict warnings & request validation tests
    ├── server.test.js               # API handlers, CSP/security headers, CORS, rate limit & ETag tests
    └── ui.test.js                   # Static serving, XSS safety, HTML/CSS markers, i18n & helper unit tests
```

---

## 4. Decision Logic, CPCB Conversion & GenAI Fallback

- **Pure Deterministic Engine (`src/logic/`):**
  - **CPCB AQI Banding (`aqiBands.js`):** Classifies `0–50` Good, `51–100` Satisfactory, `101–200` Moderate, `201–300` Poor, `301–400` Very Poor, and `401–500+` Severe (`501–999` flagged `exceedsScaleMax: true`).
  - **Pollutant Conversion (`cpcbAqi.js`):** Converts `PM2.5` and `PM10` concentrations (µg/m³) into CPCB sub-indices via official breakpoint linear interpolation, taking the higher sub-index and recording `dominantPollutant`.
  - **Conflict Detection (`validator.js`):** Warns on contradictory settings (e.g., running a purifier with open windows at AQI `>= 201`, outdoor walking/cycling with respiratory sensitivity at AQI `>= 301`, biomass cooking with limited ventilation, or `commuter` persona paired with `wfh`).
  - **Ranking (`recommend.js`):** Filters actions in `src/data/actions.js` by `minBand`, `budget`, and hardware/commute/cooking/persona gates, then ranks the top `3` per category (`routine`, `indoor`, `sustainable`) using `SCORING_CONFIG.WEIGHTS`.

- **Decision Matrix Summary:**

| CPCB AQI Band             | Household / Persona Focus      | Home / Lifestyle Fit           | Prioritized Guidance Across Categories                                                         |
| :------------------------ | :----------------------------- | :----------------------------- | :--------------------------------------------------------------------------------------------- |
| **Good / Satisfactory**   | All households, societies      | Cooking fuel, errands          | Baseline indoor cooking exhaust/pot lids, no incense/trash burning, trip chaining              |
| **Moderate (`101–200`)**  | Children, elderly, respiratory | Road-facing or ventilated home | Shift outdoor exertion to afternoon, air out `1–4 PM`, wet mop, transit/carpool swaps          |
| **Poor (`201–300`)**      | Sensitive groups, two-wheelers | AC / purifier / zero budget    | Indoors PT/exercise, fit-tested N95, cloth/tape gap sealing, owned HEPA or AC recirculation    |
| **Very Poor (`301–400`)** | High-risk households, schools  | No purifier + moderate budget  | Stagger commutes/WFH, outdoor staff rotation, HEPA/MERV-13 bedroom filtration, cleaner cooking |
| **Severe (`401–500+`)**   | Everyone, medical escalation   | Any setup                      | Maximum indoor containment, N95 outdoor protection, zero burning, immediate symptom escalation |

- **GenAI Proxy & Rule-Based Fallback (`src/services/llmClient.js`):**
  - Uses `LLM_API_KEY` (`x-goog-api-key` header) on the server only (`8000 ms` timeout, max `1` retry).
  - Isolates user input inside `<USER_DATA>` via `escapePromptData()` under fixed system prompts.
  - Rejects malformed JSON, hallucinated action IDs, invented numbers/percentages, and unsafe medical advice (`validatePlanLlmOutput`, `validateAskLlmOutput`).
  - Falls back deterministically (`buildRuleBasedPlanNarrative`, `buildRuleBasedAskAnswer`) whenever `LLM_API_KEY` is missing or Gemini fails/times out/fails validation.

- **Impact Figures & Limits (`src/data/actions.js`):** All exposure-reduction and emissions-avoided ranges come directly from the curated static catalog, never from LLM generation. Actual results vary with room sealing, purifier CADR, mask seal fit, and ambient pollution levels.

---

## 5. How to Run, Test, Lint, Format & Typecheck

**Prerequisites:** Node.js `>=22.0.0` (verified on `v24.x`).

### 1. Install Dev Tooling (Optional for Runtime, Required for Lint/Format/Typecheck)

```bash
npm ci
```

_(The server itself uses zero third-party runtime dependencies.)_

### 2. Run the Application

- **Without an API key (automatic rule-based fallback):**

  ```bash
  npm start
  ```

  Open `http://localhost:3000`. All CPCB banding, city AQI lookup (`GET /api/aqi`), ranking, impact figures, medical triage, and follow-up Q&A work immediately.

- **With Gemini API key and custom settings:**
  ```bash
  cp .env.example .env
  # Edit .env to set LLM_API_KEY, and optionally PORT, AQI_CACHE_TTL_MINUTES, LOG_LEVEL, ALLOWED_ORIGIN
  node --env-file=.env src/server/main.js
  ```
  Invalid environment variables fail fast at startup (`validateStartupConfigOrExit`) with exit code `1` and a clear error message.

### 3. Quality & Verification Scripts

```bash
npm test              # Run all 89 unit and integration tests (node --test)
npm run test:coverage # Run tests with --experimental-test-coverage report
npm run lint          # Run strict ESLint checks (zero warnings/errors, no eslint-disable)
npm run lint:fix      # Auto-fix ESLint issues where safe
npm run format        # Format code, HTML, CSS, JSON, and Markdown with Prettier
npm run format:check  # Verify formatting without modifying files
npm run typecheck     # Run TypeScript JSDoc check (tsc -p jsconfig.json --noEmit)
npm run check         # Full CI gate: lint + format:check + typecheck + test:coverage
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci` and `npm run check` automatically on every push and pull request to `main`.

---

## 6. Key Design Decisions

1. **Deterministic Core First, AI Second:** Keeping `src/logic/` and `src/data/` free of I/O and LLM dependencies guarantees reproducible rankings, verifiable impact figures, and uninterrupted service without an API key.
2. **JSDoc + `// @ts-check` Over Transpilation:** Provides `strict: true` static type checking (`npm run typecheck`) with zero build step and directly runnable ES modules.
3. **Server-Side Proxies for Open-Meteo & Gemini:** Keeps API keys off the client, enforces `5 s` / `8 s` timeouts, prevents third-party browser tracking, caches city lookups (`15` min TTL), and lets strict CSP lock `connect-src` to `'self'`.
4. **Central Error Middleware & PII-Safe Logging:** `ValidationError`, `UpstreamError`, `RateLimitError`, and `AppError` flow through `withErrorHandling()` (`src/server/errorHandler.js`) so no stack traces or secrets leak, while `src/logger.js` automatically strips user locations, questions, IPs, and tokens.
5. **Pure Testable UI Helpers:** Isolating sanitization, AQI bounds, manual-edit tracking, and banner formatting in `src/ui/helpers.js` allows unit testing without browser automation.

---

## 7. Accessibility & Security Highlights

- **Accessibility (`tests/a11y.test.js`):** Skip link targeting `<main tabindex="-1">`, sequential heading hierarchy (`h1` -> `h2` -> `h3` -> `h4`), explicit `<label for>` on every control, `aria-live="polite"` + `role="alert"` announcements, keyboard step-navigation focus restoration, `44px` minimum touch targets, `3px` `:focus-visible` outlines, WCAG AA (`>= 4.5:1`) contrast verified across all palettes, `@media (prefers-contrast: more)`, `@media (prefers-reduced-motion: reduce)`, and **English / Hindi** switching.
- **Security ([SECURITY.md](SECURITY.md), `tests/server.test.js`):** Strict CSP without `'unsafe-inline'` or `'unsafe-eval'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, explicit CORS allowlist, `16 KB` body limit, prototype-pollution guard, per-IP rate limiting (`30 req/min`), path-traversal blocking, DOM `textContent`-only rendering, and pinned devDependencies (`0` `npm audit` vulnerabilities).

---

## 8. Assumptions, Limitations & Future Work

### Assumptions & Limitations

- **Modeled Data Estimate:** `GET /api/aqi` uses Open-Meteo modeled air quality rather than ground monitoring station feeds, so readings may differ from the nearest physical CPCB station; users can always override or enter AQI manually.
- **PM2.5 & PM10 Sub-Index Basis:** Auto-fetched CPCB AQI is computed strictly from `PM2.5` and `PM10` concentrations rather than all 8 CPCB NAQI pollutants (`NO2`, `SO2`, `CO`, `O3`, `NH3`, `Pb`).
- **In-Memory State:** Both the `15`-minute AQI lookup cache (`500` max entries) and per-IP rate limiter (`2000` max buckets) are in-memory per process and reset on server restart.
- **Indicative Guidance Only:** Impact numbers are educational estimates, and severe medical flags/symptoms escalate users to consult a qualified physician immediately.

### Future Work

- Integrate official ground-station CPCB / CAAQMS feeds (covering gaseous pollutants when available) alongside Open-Meteo modeled fallback.
- Add regional Indian language translations (Punjabi, Bengali, Marathi, Urdu) in `src/ui/i18n.js`.
- Support printable one-page advisories for schools and housing society notice boards plus optional PWA offline caching for low-connectivity days.
