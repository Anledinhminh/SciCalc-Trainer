# Security Policy / Chính sách Bảo mật

## Supported Versions

`SciCalc-Trainer` is a 100% client-side static web application (no backend, no user accounts, no server-side database). Security updates are applied directly to the `main` branch.

| Version | Supported |
| :--- | :---: |
| `1.x` (`main`) | ✅ |

## Threat Model & Built-In Defenses

- **Zero remote API calls:** Production CSP locks `connect-src 'self'`, `script-src 'self'` (no `'unsafe-inline'` scripts, no `'unsafe-eval'`), `object-src 'none'`, and `frame-ancestors 'none'`.
- **KaTeX rendering safety:** All KaTeX calls enforce `trust: false` to block `\url`, `\href`, `\htmlClass`, and raw HTML injection.
- **Shareable `#recipe=` links:** Decoded tokens are strictly bounded in size and validated key-by-key against the static `ALL_KEY_IDS` allowlist before any execution.

## Reporting a Vulnerability

If you discover a security vulnerability (such as XSS via KaTeX/formula parsing, CSP bypass, or a vulnerable dependency):

1. **Do not** disclose it publicly in an open Issue before maintainers can investigate.
2. Use GitHub's **Private Vulnerability Reporting** ("Security → Advisories → Report a vulnerability") on this repository, or contact the maintainer with reproduction steps.
3. We aim to acknowledge reports within **72 hours** and ship a fix promptly.
