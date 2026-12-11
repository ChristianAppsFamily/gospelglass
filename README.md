# Gospel Glass

A portrait game built with Expo SDK 58, React Native, and SVG. Turn the outer ring to match the falling pane at the brass pointer. Drag horizontally anywhere in the play area or use the left and right arrow keys in the browser. Press Escape to pause or resume on desktop. On Apple TV, use the Siri Remote left and right.

The Scripture library contains 50 passages about Jesus’ divinity, his words about eternal life, and his death and resurrection. It uses the public-domain [World English Bible Classic](https://ebible.org/eng-web/copyright.htm). The title, completed windows, and game-over screens show excerpts.

## Run locally

Use Node.js 22.13+ or 24.3+.

```sh
npm ci
npm run web
```

Use `npm start` for the Expo development server. With the corresponding native toolchain installed, `npm run android` launches a local Android build and `npm run ios` launches a local iOS build on macOS. Those commands are for simulator/emulator only — they are not the download-to-phone path.

### iOS in Xcode

Generate the phone native project, then open the CocoaPods workspace (not the `.xcodeproj`):

```sh
npm run prebuild:ios
open ios/GospelGlass.xcworkspace
```

In Xcode, choose the Gospel Glass scheme, your signing team, and an iPhone or iPad simulator. `npm run ios` builds and launches that same workspace.

`ios/` and `android/` stay gitignored. Phone and Apple TV prebuilds overwrite the same folders, so do not commit them.

### Apple TV

```sh
npm run ios:tv
```

That regenerates `ios/` for tvOS and launches the Apple TV simulator. Switch back to iPhone/iPad with:

```sh
npm run ios:phone
```

`--clean` is required when switching; it deletes the other platform’s `ios/` folder.

## Ads

iPhone, iPad, and Android show an anchored banner under the play stage and an interstitial only when **Play again** is pressed after game over. Web and Apple TV ship without the Google Mobile Ads SDK (AdMob does not support tvOS).

Debug builds use Google’s test app and unit IDs. For store builds, set production AdMob **App** IDs (the `ca-app-pub-…~…` values from AdMob → App settings) as EAS secrets or env on the **production** profile so Release store builds do not ship Google’s test App IDs. Preview can keep test IDs for device QA:

```sh
export ADMOB_IOS_APP_ID='ca-app-pub-xxxxxxxx~yyyyyyyy'
export ADMOB_ANDROID_APP_ID='ca-app-pub-xxxxxxxx~zzzzzzzz'
npx expo prebuild --clean
```

Confirm the AdMob Android app package is `com.christianappempire.gospelglass` so it matches this project.

## Phone installs (Release, no Metro)

Phone testing uses **Release** builds with JavaScript embedded in the binary. Do not use the Expo development client or a running Metro packager on device.

### Internal preview (download and install)

```sh
npx eas-cli login
npm run eas:preview:android
npm run eas:preview:ios
```

Open the Expo build page link, download the APK (Android) or install the internal iOS build on a registered device. The app opens Gospel Glass directly — no Expo launcher, no Metro.

### Store / TestFlight (production Release)

```sh
npm run eas:production:ios
npm run eas:submit:ios
npm run eas:production:android
```

iOS production goes to TestFlight or the App Store after submit. Android production is a store AAB for Play.

TV profiles (`preview_tv`, `production_tv`) set `EXPO_TV=1`. The `development` / `development_tv` profiles still build a Metro-dependent development client for local simulator work only — they are not the phone-install path.

A later tvOS App Store build that shares the iOS bundle ID should use local credentials so its provisioning profile does not replace the iOS profile in Expo Services.

The existing [Expo project](https://expo.dev/accounts/christappsfamily/projects/gospel-glass) is `christappsfamily/gospel-glass`. Sign in with access to that project for EAS builds. The iOS bundle ID and Android application ID are both `com.christianappempire.gospelglass`. App Store Connect Apple ID is `6845846412` (SKU `gospelglass2026`).

## Build

```sh
npm run build:web
npm test
```

The web export is in `dist/`. Serve the contents at the site root with a static HTTP server.

The Cormorant Garamond font is distributed under the SIL Open Font License. See `public/licenses/cormorant-garamond.txt`.
