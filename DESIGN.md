# PayWave design direction

Direction for the PayWave Expo app (`frontend`) and its Spring Boot API. The antislop rules filter this direction; they do not replace it.

- **Reading:** consumer e-wallet for Indonesian mobile users, in a clean fintech-blue style.
- **Dial:** ENERGY 1 / RHYTHM 1 / MOTION 1.

## Identity

PayWave is a daily-money app: check balance, top up, send to a phone number, read the receipt. The surface is calm and list-first. Blue is the single brand accent and marks the primary action on each screen; green and red appear only on money direction (in/out, success/failed).

## Palette

| Role | Token | Reason |
|---|---|---|
| Primary | `primary #0066FF` | Brand blue; primary buttons, links, active tab, focus. |
| Text | `textPrimary #0F172A`, `textSecondary #64748B`, `textTertiary #64748B` | Tertiary was raised to the same 4.7:1 contrast as secondary so timestamps and hints pass WCAG AA on white. |
| Surfaces | `background #F8FAFC`, `surface #FFFFFF`, `border #E2E8F0` | Cards separate from the canvas with a hairline border, not heavy shadow. |
| Money direction | `success #10B981`, `danger #EF4444` | Incoming/outgoing amounts and status only. |

## Typography and layout

System font stack (San Francisco / Roboto) for native feel; weights 600 to 800 for titles and amounts. Amounts use tabular-friendly large sizes. Bottom tab navigation with five destinations; sheets for top-up instructions, transfer confirmation, and PIN entry.

## Icons

Lucide icons at 18 to 22px because they match React Native's stroke weight and ship as a single tree-shaken set. Each icon is chosen for literal meaning (receipt for empty history, key for demo login, flask for mock mode, send for transfer). Every icon-only control carries an `accessibilityLabel` and `accessibilityRole="button"`; the PIN pad labels each key by its digit.

## Honesty rules for this demo

- Mock mode is labelled "Mock Mode" in the header and in Profile; Live API mode is labelled "Live API". The user can see which data source is active.
- The home banner says transfers carry no extra admin fee in this demo; it no longer promises "free forever".
- Empty states explain what to do next (top up or transfer). Errors surface the API message through the toast and inline field errors.
- No fabricated partner logos, certifications, or usage statistics.
