# Chesspot Offline Hotspot Mode — Android Setup

No extra Gradle dependencies are required! `ChesspotHotspotServer.java` uses pure Java (zero external WebSocket libraries) and works on Android API 21+.

## 1. Copy the Java files into your Android project
Copy these 3 files into:
```
android/app/src/main/java/com/chesspot/app/
```
- `ChesspotHotspotServer.java`
- `ChesspotHotspotPlugin.java`
- `MainActivity.java` *(replaces the default file; preserves your Back button exit confirmation popup too)*

## 2. Update `android/app/src/main/AndroidManifest.xml`
*(Note: edit `android/app/src/main/AndroidManifest.xml`, **not** the empty file inside `capacitor-cordova-android-plugins/`.)*

Add these permissions above `<application>`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
```

And add `android:usesCleartextTraffic="true"` on the `<application ...>` tag so local hotspot `ws://` and `http://` connections are allowed on Android 9+:
```xml
<application
    android:usesCleartextTraffic="true"
    ... >
```

## 3. Sync web files and rebuild APK
1. Copy the updated `index.html`, `style.css`, `game.js`, and **`capacitor.config.json`** (contains `"server": { "androidScheme": "http", "cleartext": true }` so joining APKs are not blocked by Chromium Mixed Content rules when opening `ws://<host-ip>:3000`).
2. Copy `index.html`, `style.css`, and `game.js` into `www/`.
3. Run:
   ```bash
   npx cap sync android
   ```
4. Open in Android Studio and rebuild / install the APK on your phones.

## 4. How to play over Hotspot (no laptop, no internet)
1. **Host phone:** Turn on **Mobile Hotspot** (mobile data can be OFF). Open Chesspot → **Adjust mode** → pick a **Hotspot / LAN** mode (2, 3, or 4 players) → stay on **Host Game** → tap **Start Hotspot Server**.
   - Chesspot starts the local relay server on port `3000`, displays the hotspot IP (usually `192.168.43.1` or `192.168.x.x`) and room code, and connects the host automatically.
2. **Other players (with APK):** Connect to that hotspot → open Chesspot → **Adjust mode** → same **Hotspot / LAN** mode → **Join Game** → enter the Host IP and Room Code, pick a seat, tap **Connect to Room**.
3. **Friends without the APK:** Connect to the hotspot and open `http://<host-ip>:3000` in Chrome/Safari — the host phone serves Chesspot directly!
4. **Start the match:** Once players connect, the host closes Adjust mode and taps any timer tile on the home screen — all connected phones jump straight into the match with the same clock.
