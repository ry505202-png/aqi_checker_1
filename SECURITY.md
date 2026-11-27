# Security Policy

## Supported Versions

Security updates are applied to the `main` branch of `winter-smog-assistant`.

| Version | Supported |
| ------- | --------- |
| `0.1.x` | Yes       |

## Reporting a Vulnerability

If you discover a security issue, please report it privately to the repository maintainer before opening a public issue:

1. Avoid sharing exploit details or secrets publicly.
2. Include reproduction steps, affected endpoint or module, and potential impact.
3. Expect an initial acknowledgement within 72 hours and a coordinated fix once verified.

## Security Controls in This Application

- **Server-side secret isolation**: `LLM_API_KEY` is read exclusively by the Node server (`src/config/appConfig.js`, `src/services/llmClient.js`) and is never sent to browser code or included in HTTP error payloads.
- **Strict Content Security Policy (CSP)**: Every response sets:
  `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`
  with no `'unsafe-inline'` or `'unsafe-eval'`.
- **Hardened HTTP headers**: Every response sends `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: geolocation=(), microphone=(), camera=()`, and `Cache-Control: no-store` (or bounded public caching for static assets).
- **CORS allowlist**: Restricted to same-host origins and explicitly configured `ALLOWED_ORIGIN` URLs (wildcard `*` is rejected at startup).
- **Input and payload guards**: Strict schema validation, control-character sanitization, `16 KB` JSON body limit, recursive prototype-pollution key rejection (`__proto__`, `constructor`, `prototype`), and URL-encoded query parameters.
- **Outbound network isolation**: Server-side fetches enforce `http:`/`https:`, host allowlisting for Open-Meteo (`geocoding-api.open-meteo.com`, `air-quality-api.open-meteo.com`), `AbortController` timeouts, and bounded retries (`maxRetries <= 1`).
- **Rate limiting and PII-safe logging**: Fixed-window per-client rate limiting returns HTTP `429` with `Retry-After`, and `src/logger.js` scrubs personal data, query strings, IP addresses, and secrets.
- **Dependency hygiene**: Exact dependency versions are pinned in `package.json` and `package-lock.json`, and verified with `npm audit`.
