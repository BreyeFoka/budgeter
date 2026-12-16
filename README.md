# Budgeter

A budgeting app in React Native (Expo). It's the quicker prototype I built before the Flutter version, [momo-expense-tracker](https://github.com/BreyeFoka/momo-expense-tracker), which has the finished SMS parsing and receipt scanning.

## Screens

- Home with recent spending
- Add an expense, with a category
- Budget, with a limit per category
- Wallet and Insights, with totals and where the money went
- Import from a mobile money SMS: paste the message and it pulls out the amount and the merchant
- Scan a receipt with Gemini (needs your own API key)

Everything is stored on the phone with MMKV, through a Zustand store. There's no account and no server.

## Running it

```bash
pnpm install
pnpm expo start
```

MMKV needs a development build, so it won't run in Expo Go. Use `pnpm expo run:android` or `pnpm expo run:ios`.

To try receipt scanning, put a Gemini API key in `GEMINI_API_KEY` in `app/expense/scan_receipt.tsx`. Don't commit it.

## Status

A prototype. The SMS parser only knows a few message formats (M-Pesa and Ghana MoMo style), and the receipt scanner has the key hard-coded. The Flutter app replaced it.
