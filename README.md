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
