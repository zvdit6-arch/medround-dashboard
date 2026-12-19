---
description: MedRound Internal Medicine Dashboard project invariants and safety rules
---

# MedRound Workspace Rules

- **PDPA & Data Access:** All cloud patient/room reads and writes go through `/api/rooms` and `/api/patients` verified by the signed `HttpOnly` room cookie (`src/lib/session.ts`) using `SUPABASE_SERVICE_ROLE_KEY`. Direct `anon` access to `public.rooms` and `public.patients` is intentionally revoked.
- **3-State Patient Lifecycle:** Keep `Active` (`!isArchived && !deletedAt`), `D/C Archive` (`isArchived && !deletedAt`), and `Trash Bin` (`Boolean(deletedAt)`) strictly separated. Split View and mobile Bed Switcher must only list Active non-D/C cases.
- **Adult Med Formulary Only:** `src/lib/med-presets.ts` is strictly for Adult Internal Medicine; never import pediatric or OB-GYN doses into it. Keep `drug-lists/` gitignored.
- **Verify Before Push:** Run `npx tsc --noEmit` before committing and pushing changes to `origin/main` (auto-deploys to Vercel).
