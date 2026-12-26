# Nepal Land Converter & Valuation (नेपाल जग्गा रूपान्तरक र मूल्याङ्कन)

A modern, offline-first Material 3 Android & Web Application for Nepalese land measurement, conversion, and property valuation.

Repository: **`chandansony242-stack/land-convertor_apk`**

---

## 📱 How to Download & Install

### Method 1: Instant Install on Android (PWA / WebAPK - Recommended)
1. Open the app link in **Google Chrome** on your Android phone.
2. Tap the **three dots (⋮)** in the top right corner.
3. Tap **"Install app"** or **"Add to Home screen"**.
4. The app will install with its official Nepal icon, splash screen, and work **100% offline with zero internet required**.

---

### Method 2: Automatic APK Generation via GitHub Actions
This repository includes an automated GitHub Action workflow (`.github/workflows/build-apk.yml`):
1. Push your code to `https://github.com/chandansony242-stack/land-convertor_apk.git`:
   ```bash
   git add .
   git commit -m "Add Nepal Land Converter app"
   git push -u origin main
   ```
2. On GitHub, go to the **Actions** tab of your repository `chandansony242-stack/land-convertor_apk`.
3. The **"Build Android APK"** action will run automatically.
4. Once completed (approx. 2-3 mins), scroll to **Artifacts** and download **`Nepal-Land-Converter-APK`** (`app-debug.apk`) directly to your Android device!

---

### Method 3: Build Native APK Locally (Android Studio & Capacitor)
If you have Android Studio installed on your computer:

```bash
# 1. Install dependencies
npm install

# 2. Build web assets
npm run build

# 3. Add Capacitor Android platform
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android

# 4. Open in Android Studio
npx cap open android
```
In Android Studio, click **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Your `.apk` will be generated in `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 📐 Features

- **Terai 4-Tier B-K-D-K Format**: Bigha - Kattha - Dhur - Kanwa (`0-2-10-0`)
- **Hill 4-Tier R-A-P-D Format**: Ropani - Aana - Paisa - Daam (`1-4-2-1`)
- **All Major Units**: Square Feet ($\text{ft}^2$), Square Meter ($\text{m}^2$), Kattha, Bigha, Dhur, Kanwa, Aana, Ropani, Acre, Hectare
- **Land Value Calculator**: Calculates property values in NPR with South Asian grouping (Lakhs, Crores, Arabs) and Devanagari numbers
- **Budget to Land Calculator**: Determines how much land you can buy with your budget
- **Calculation History**: Saved locally in device storage with delete & export options
- **Bilingual**: English & नेपाली (Nepali)
- **100% Offline Support**: Works without any internet connection
