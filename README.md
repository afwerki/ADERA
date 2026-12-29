# ADERA

A mobile transfer and messaging demo for iOS and Android, built with Expo SDK 58, React Native and TypeScript.

## Run locally

Use Node 24 LTS (24.3 or later) and npm.

```sh
npm ci
npm run ios
```

On a Mac with Xcode and an installed simulator, this compiles and opens the local development build. For a connected iPhone, use `npx expo run:ios --device` instead and select your signing team if prompted. After installing the development build, start Metro with `npx expo start --dev-client`. Rebuild after changing native dependencies or native configuration.

For Android use `npm run android` with an emulator or connected device. For a compatible Expo Go installation, start with `npx expo start --go` and scan the QR code.

The development app uses `com.habeshatech.adera` and the `adera` URI scheme.

## Try the app

- Swipe through Community events below Recent activity. Tap a card to expand or collapse it.
- Tap the portrait next to the bell for account settings and transfer defaults.
- Choose Send money on Home or tap a recipient under Quick send.
- Enter GBP or ETB. The sample quote uses £1 = 206.25 ETB, with £1.99 added to the sender's total. Amounts are stored in minor units and rounded to the nearest penny or cent.
- Choose a sample recipient, delivery option and payment method. Edit any detail on Review before confirming.
- Open the Messages tab, open Selam's chat and send a message. Start a transfer there and share the simulated receipt back into the conversation.
- Open Activity to check seven days of transfers, filter by status, revisit a receipt or repeat a transfer.

All names and account details are fictional. Messages, unread counts and transfers exist in memory and reset on reload. The app has no payment processing, live quotes, authentication, backend, message delivery or persistent storage. Use sample data only.

## Checks

```sh
npm run typecheck
npm test
npx expo export --platform all
```

The export generates JavaScript bundles in dist. Installing standalone native apps requires a separate native build.

## Where to make changes

| File | Responsibility |
| --- | --- |
| App.tsx | Navigation, shared session state, header, bottom tabs and screen layout |
| src/screens/Home.tsx | Rate card, quick send, recent transfers and placement of announcements |
| src/events/EventAnnouncements.tsx | Fictional event list and expandable cards. Edit the events array here. An empty list hides this section. |
| src/screens/Recipients.tsx | Saved recipients, contact selection and new chat picker |
| src/screens/Send.tsx | Amount, delivery, payment, review and receipts |
| src/screens/Activity.tsx | Transfer history, shared transfer list and notifications |
| src/screens/Profile.tsx | Account details, settings and transfer preferences |
| src/screens/Messages.tsx | Chat list, conversation and composer |
| src/ui.tsx | Shared controls, typography and colours |
| src/Art.tsx | Vector artwork and icons |
| src/model.ts | Demo data, quotes and receipt sharing |
| tests/model.mjs | Calculations, input limits and duplicate sharing tests |
