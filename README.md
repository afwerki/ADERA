# ADERA

A mobile transfer and messaging demo for iOS and Android, built with Expo SDK 58, React Native and TypeScript.

## Run locally

Use Node 24 LTS (24.3 or later) and npm.

```sh
npm ci
npx expo start
```

On an iPhone, install a compatible Expo Go build, connect to the same network and scan the QR code with Camera. On Android, scan from Expo Go. On a Mac with Xcode and an installed simulator, press i in the Expo terminal. Press a for a configured Android emulator.

## Try the app

- Choose Send money on Home or tap a recipient under Quick send.
- Enter GBP or ETB. The sample quote uses £1 = 206.25 ETB, with £1.99 added to the sender's total. Amounts are stored in minor units and rounded to the nearest penny or cent.
- Choose a sample recipient, delivery option and payment method. Edit any detail on Review before confirming.
- Tap the floating chat button, open Selam's chat and send a message. Start a transfer there and share the simulated receipt back into the conversation.
- Open Activity to revisit a receipt or repeat a transfer.

All names and account details are fictional. Messages, unread counts and transfers exist in memory and reset on reload. The app has no payment processing, live quotes, authentication, backend, message delivery or persistent storage. Use sample data only.

## Checks

```sh
npm run typecheck
npm test
npx expo export --platform all
```

The export generates JavaScript bundles in dist. Installing standalone native apps requires a separate native build.

## Source

- App.tsx handles navigation, conversation state and transfer screens.
- src/Art.tsx contains the vector artwork and icons.
- src/ui.tsx contains shared controls, typography and colours.
- src/model.ts contains the example data, quote calculations and receipt sharing logic.
- tests/model.mjs checks calculations, input limits and duplicate sharing.
