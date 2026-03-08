# Security Policy

## Supported Versions

The latest release branch is supported.

| Version | Supported |
| --- | --- |
| `v1.x` | Yes |
| `< v1.0.0` | No |

## Reporting a Vulnerability

If you discover a security issue, please report it privately and do not open a public issue.

Preferred process:

1. Create a private GitHub security advisory in this repository.
2. Include clear reproduction steps, impact, and any proof-of-concept details.
3. Share affected files, endpoints, and environment conditions.

Response targets:

- Initial acknowledgement: within 72 hours
- Triage update: within 7 days
- Fix timeline: based on severity and exploitability

## Disclosure Policy

- Please allow time for triage and remediation before public disclosure.
- After a fix is released, coordinated disclosure is encouraged.

## Security Best Practices

- Never commit secrets (`.env`, API keys, tokens, service-role credentials).
- Rotate credentials if they were ever exposed.
- Keep dependencies updated and review lockfile changes.
- Restrict production database/network access to required sources only.
