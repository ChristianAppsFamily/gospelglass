# Gospel Glass

A portrait game built with Expo SDK 58, React Native, and SVG. Turn the outer ring to match the falling pane at the brass pointer. Drag horizontally anywhere in the play area or use the left and right arrow keys in the browser. Press Escape to pause or resume on desktop.

The Scripture library contains 50 passages about Jesus’ divinity, his words about eternal life, and his death and resurrection. It uses the public-domain [World English Bible Classic](https://ebible.org/eng-web/copyright.htm). The title, completed windows, and game-over screens show excerpts.

## Run locally

Use Node.js 22.13+ or 24.3+.

```sh
npm ci
npm run web
```

Use `npm start` for the Expo development server. With the corresponding native toolchain installed, `npm run android` launches a local Android build and `npm run ios` launches a local iOS build on macOS.

## Build

```sh
npm run build:web
npm test
```

The web export is in `dist/`. Serve the contents at the site root with a static HTTP server.

The EAS `preview` profile builds an Android APK for internal testing:

```sh
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

The existing [Expo project](https://expo.dev/accounts/christappsfamily/projects/gospel-glass) is `christappsfamily/gospel-glass`. Sign in with access to that project for EAS builds. The iOS bundle ID is `com.christianappempire.gospelglass`. The Android application ID is `com.stainedglasssunday.game`.

The Cormorant Garamond font is distributed under the SIL Open Font License. See `public/licenses/cormorant-garamond.txt`.
