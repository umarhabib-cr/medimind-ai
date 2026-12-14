# Security Policy

## Scope

MediMind AI is an educational software prototype. It is not designed, validated, or approved for clinical use and must not be used with identifiable patient information.

## Reporting a vulnerability

Please do not publish secrets, patient data, or exploit details in a public issue. Contact the repository owner privately through the contact method listed on their GitHub profile and include a concise description and reproduction steps.

## Current limitations

- No user accounts or authenticated access control.
- Session identifiers are not an authentication mechanism.
- Local SQLite storage is not encrypted at rest.
- The service has not undergone a formal security or clinical safety assessment.
- Do not expose an instance to the public internet with real patient data.

## Safe-use expectations

Keep provider credentials server-side, use synthetic or de-identified sample documents, restrict network access, and review applicable privacy and regulatory requirements before any real-world deployment.
