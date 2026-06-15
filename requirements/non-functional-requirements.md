# Non-Functional Requirements Document (NFRD)

## 1. Performance & Latency
- Job vector recommendation matching computations must complete within 2000ms.
- The UI must render stats and charts using transitions and optimizations, avoiding scroll lag.

## 2. Accessibility & Web Standards
- The application must target WCAG 2.1 Level AA conformance, maintaining proper color contrast and discernible component names.
- Lighthouse scores must target:
  - Accessibility: 90+
  - Best Practices: 90+
  - SEO: 90+

## 3. Security
- Credentials must be hashed using Bcrypt.
- Session authorization must be enforced via JWT headers.
- Backend API endpoints must implement rate limiters to prevent DDoS or scraping loops.
