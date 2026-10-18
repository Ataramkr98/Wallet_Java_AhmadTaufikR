# Screenshots

Capture Expo web at 1440px and 390px:

- login (demo chips)
- home (balance card)
- transfer (confirm + PIN)
- history (filter/search)
- profile (mock toggle)

Save as docs/screenshots/01-login.png etc. and link from root README.

## How to capture

1. Start Mock mode (fastest, no backend):
   ```bash
   cd frontend
   npm install
   npm run web
   ```
2. Open the web URL in Chrome/Edge. Open DevTools → Device Toolbar:
   - Desktop: 1440 × 900.
   - Mobile: 390 × 844 (iPhone 14-ish).
3. Capture in order (PIN `123456`, Rina chip on login):
   1. `01-login.png` — login screen with "Akun Demo Cepat" chips visible.
   2. `02-home.png` — home after tapping Rina: balance card (Rp 1.250.000) + recent transactions.
   3. `03-transfer.png` — transfer screen: receiver Budi, amount 50.000, confirm sheet + PIN pad visible.
   4. `04-history.png` — history with a filter (e.g. Top Up) and/or a search query typed.
   5. `05-profile.png` — profile with the Mock/Live toggle visible.
4. Save PNGs into this folder (`docs/screenshots/`) with exactly these names.
5. Keep the status bar / demo data unedited — real mock balances only, no fake stats.
6. If capturing Live mode instead, note it in the PR description; screens look identical when seeded.

## Checklist

- [ ] `01-login.png` (1440px + 390px if layout differs)
- [ ] `02-home.png`
- [ ] `03-transfer.png`
- [ ] `04-history.png`
- [ ] `05-profile.png`
- [ ] Root `README.md` Screenshots section links resolve to these files
