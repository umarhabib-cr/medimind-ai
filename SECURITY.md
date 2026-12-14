# Security Policy

## Scope

MediMind AI is an educational portfolio prototype. It is not designed, validated, or approved for clinical use and must not be used with identifiable patient information.

## Reporting a vulnerability

Do not publish secrets, patient data, or exploit details in a public issue. Contact the repository owner privately through the contact method listed on their GitHub profile and include a concise description and reproduction steps.

## Current safeguards

- Passwords are hashed with Argon2.
- Protected API routes require a signed JWT bearer token.
- Conversations and their documents are scoped to the authenticated account.
- Session ownership is checked server-side; a session identifier is not an authorization credential.
- Provider credentials remain server-side.
- PDF uploads have a size limit, extension/signature checks, and text extraction bounds.
- PostgreSQL foreign keys cascade conversation deletion to its messages and documents.

## Current limitations

- No email verification, password reset, MFA, account recovery, or refresh-token rotation.
- Access tokens are held in browser session storage in this demo; production should use a reviewed secure HttpOnly cookie design with CSRF protection as appropriate.
- No API rate limiting or formal brute-force protection.
- No formal penetration test, security audit, or clinical safety validation.
- Database schema creation uses SQLAlchemy metadata at startup; a production release should use reviewed Alembic migrations.
- Uploaded document text and embeddings are stored in the database without application-level encryption.
- Do not expose an instance to the public internet with real patient data.

## Safe-use expectations

Use synthetic or de-identified sample documents. Keep provider credentials private, use strong unique JWT and database passwords, restrict network access, and review applicable privacy and regulatory requirements before any real-world deployment.
