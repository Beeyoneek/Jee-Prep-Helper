# BEEYONEEK 🚀
**Be Unique. Be Unstoppable.** — The ultimate offline-first mobile & web JEE PYQ practice app built with React 19, TypeScript, Tailwind CSS, and Capacitor.

![Home Screen](docs/screenshots/home.jpg) ![Practice Screen](docs/screenshots/practice.jpg) ![Profile Screen](docs/screenshots/profile.jpg)

---

## 🌟 Key Features

- **5,752+ Verified JEE PYQs**: Comprehensive question bank covering JEE Main & Advanced (2007–2026) across Physics, Chemistry, and Mathematics.
- **Offline-First & Cloud Sync**: LocalStorage persistence combined with Firebase / Firestore real-time cloud sync (`src/services/cloudSync.ts`).
- **Mistake Book & Revision**: Intelligent flagging and review filters (bookmarked, to-revise, mastered, incorrect attempts) in `src/pages/Revision.tsx`.
- **Exam Simulation**: Timed practice mode with rich math rendering (`MathText.tsx`) and instant step-by-step solutions.
- **Mobile Ready (Capacitor & AdMob)**: Configured for native Android APK compilation with integrated AdMob banner, interstitial, and rewarded ad units (`src/components/AdMob.tsx`).
- **Analytics & Insights**: Deep performance breakdown by subject, chapter, accuracy, and streak tracking (`src/pages/Insights.tsx`).

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Mobile**: Capacitor (Android / iOS).
- **Backend / Sync**: Firebase Auth & Firestore.
- **State Management**: React Context (`AuthContext.tsx`), Custom Hooks (`useSelection.ts`, `usePersonalLibrary.ts`).

---

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/Beeyoneek/Jee-Prep-Helper.git
cd Jee-Prep-Helper

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 📦 Building for Android (APK)

```bash
# Build web assets and sync with Capacitor
npm run build
npx cap sync android

# Open Android Studio or compile debug APK via Gradle
cd android
./gradlew assembleDebug
```

Alternatively, trigger the automated GitHub Actions workflow (`.github/workflows/build-apk.yml`) via `workflow_dispatch` to generate and download the `app-debug` APK artifact directly.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
