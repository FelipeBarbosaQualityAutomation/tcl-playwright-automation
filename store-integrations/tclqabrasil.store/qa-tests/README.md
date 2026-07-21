# QA Tests (Playwright — JavaScript)

Isolated E2E layer. Does **not** modify `src/` or store business logic.

## Commands

```bash
yarn qa:test
yarn qa:test:desktop
yarn qa:test:mobile
yarn qa:test:ui
```

Default BASE_URL for this store: `https://www.adminqa.lojatcl.com.br`

Override:

```bash
BASE_URL=https://example.com yarn qa:test
```
