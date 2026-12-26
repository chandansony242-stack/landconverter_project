/**
 * Utility to download complete repository code as a ZIP file directly from the browser
 */
import JSZip from 'jszip';

export async function downloadProjectZip(onProgress?: (msg: string) => void) {
  try {
    onProgress?.('Preparing files...');
    const zip = new JSZip();

    // Fetch key files currently served
    const filesToFetch = [
      'index.html',
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'capacitor.config.json',
      'README.md',
      'public/manifest.json',
      'public/icon.svg',
      'src/main.tsx',
      'src/index.css',
      'src/App.tsx',
      'src/types/index.ts',
      'src/utils/conversions.ts',
      'src/utils/formatters.ts',
      'src/utils/haptics.ts',
      'src/context/translations.ts',
      'src/context/AppContext.tsx',
      'src/components/TopAppBar.tsx',
      'src/components/BottomNavBar.tsx',
      'src/components/AndroidFrame.tsx',
      'src/components/Toast.tsx',
      'src/components/ResultModal.tsx',
      'src/components/ConverterScreen.tsx',
      'src/components/ValuationScreen.tsx',
      'src/components/BudgetScreen.tsx',
      'src/components/HistoryScreen.tsx',
      'src/components/SettingsScreen.tsx',
      'src/components/DownloadModal.tsx',
    ];

    for (const filePath of filesToFetch) {
      try {
        const res = await fetch(`/${filePath}`);
        if (res.ok) {
          const content = await res.text();
          zip.file(filePath, content);
        }
      } catch {
        // continue
      }
    }

    // Add .github/workflows/build-apk.yml
    zip.file(
      '.github/workflows/build-apk.yml',
      `name: Build Android APK

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    name: Build Android APK
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install Dependencies
        run: npm install --legacy-peer-deps

      - name: Build Web Production Bundle
        run: npm run build

      - name: Set up Java 21
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Configure Android SDK
        run: |
          SDK_ROOT="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "ANDROID_HOME=\${SDK_ROOT}" >> "\${GITHUB_ENV}"
          echo "ANDROID_SDK_ROOT=\${SDK_ROOT}" >> "\${GITHUB_ENV}"
          SDKMANAGER="\$(find "\${SDK_ROOT}/cmdline-tools" -name sdkmanager -type f 2>/dev/null | head -n 1 || true)"
          if [ -n "\${SDKMANAGER}" ]; then
            yes | "\${SDKMANAGER}" --sdk_root="\${SDK_ROOT}" --licenses >/dev/null 2>&1 || true
          fi

      - name: Generate Capacitor Android Project
        run: |
          npm install --no-save --legacy-peer-deps @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android
          echo "sdk.dir=\${ANDROID_HOME}" > android/local.properties

      - name: Build Debug APK
        run: |
          cd android
          chmod +x gradlew
          ./gradlew :app:assembleDebug --stacktrace --no-daemon

      - name: Upload debug APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error

      - name: Publish APK to GitHub Releases
        id: publish_release
        continue-on-error: true
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          TAG="debug-apk-build-\${GITHUB_RUN_NUMBER}-\${GITHUB_RUN_ATTEMPT}"
          gh release create "\${TAG}" "android/app/build/outputs/apk/debug/app-debug.apk#app-debug.apk" \\
            --title "Debug APK Build #\${GITHUB_RUN_NUMBER}" \\
            --target "\${GITHUB_SHA}" \\
            --latest \\
            --notes "Automatically generated debug APK built by GitHub Actions (run #\${GITHUB_RUN_NUMBER})."
`
    );

    onProgress?.('Generating ZIP bundle...');
    const blob = await zip.generateAsync({ type: 'blob' });

    // Trigger download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nepal-land-converter-app.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onProgress?.('Downloaded successfully!');
    return true;
  } catch (err) {
    console.error('ZIP generation error:', err);
    throw err;
  }
}
