# @spectarget/agent-utils

Shared utilities and typed stubs available to all SpecTarget agents.

## Purpose

This package provides common infrastructure so agents don't reinvent the wheel:
- Typed API client stubs for DSP/analytics integrations
- Paperclip comment formatting helpers
- Date/time utilities for campaign scheduling
- Logging conventions

## Structure

```
packages/agent-utils/
├── README.md               # This file
├── src/
│   ├── clients/            # Typed API client stubs (no real credentials)
│   │   ├── iqm.ts          # IQM DSP client interface
│   │   ├── simpliifi.ts    # Simpli.fi geo-fencing client interface
│   │   ├── tradedesk.ts    # The Trade Desk client interface
│   │   ├── ga4.ts          # Google Analytics 4 client interface
│   │   └── crm.ts          # CRM client interface
│   ├── formatting/         # Output formatting helpers
│   │   ├── paperclip.ts    # Paperclip markdown comment templates
│   │   └── reports.ts      # Campaign report formatters
│   ├── dates.ts            # Date/scheduling utilities
│   └── logger.ts           # Structured logging
└── index.ts                # Re-exports
```

## Usage Pattern

Agents import from this package rather than writing raw HTTP calls:

```typescript
import { IQMClient } from '@spectarget/agent-utils/clients/iqm';
import { formatPaperclipUpdate } from '@spectarget/agent-utils/formatting/paperclip';
import { logger } from '@spectarget/agent-utils/logger';
```

## Status

- [ ] `clients/iqm.ts` — typed interface (pending Phase 3)
- [ ] `clients/simpliifi.ts` — typed interface (pending Phase 3)
- [ ] `clients/tradedesk.ts` — typed interface (pending Phase 3)
- [ ] `clients/ga4.ts` — typed interface (pending Phase 2)
- [ ] `formatting/paperclip.ts` — comment templates (pending Phase 2)
- [ ] `dates.ts` — campaign scheduling helpers (pending Phase 2)

## Secrets

No credentials live in this package. All clients accept credentials via environment variables at runtime. See `docs/secrets.md` for the secrets management pattern.
