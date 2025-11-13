
# aide — AI-Powered Financial Assistant

**aide** is a comprehensive AI-powered savings & scam-safety assistant designed for students, with a focus on financial literacy and protection.

## ✨ Features

### 🤖 AI-Powered Agents
- **FinCoach AI**: Conversational financial mentor powered by Google Gemini
- **Budget Analyzer AI**: Deep budget analysis with structured JSON responses
- **Scam Shield AI**: Real-time message analysis to detect scams and phishing

### 💰 Core Features
- **Savings Goals**: Track multiple goals with animated progress rings
- **Daily Challenges**: Gamified challenges with points and badges
- **Lesson Cards**: Bite-sized financial education with quizzes
- **Transaction Log**: Detailed history of all deposits
- **Streak Tracking**: Daily saving streaks with motivation
- **Goal Prediction**: AI-powered completion date predictions

### 🌍 Accessibility
- **Multilingual Support**: English and Swahili (expandable)
- **Onboarding Tour**: Interactive guide for new users
- **Responsive Design**: Works on desktop and mobile

### 🔐 Backend
- **Firebase Authentication**: Secure email/password auth
- **Firestore Database**: Cloud storage for user data
- **Offline Support**: localStorage fallback for offline capability

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the root directory (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` and add your keys:
   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   VITE_FIREBASE_API_KEY=your_firebase_api_key_here
   # ... (other Firebase config if you want to override defaults)
   ```
   
   **⚠️ IMPORTANT:** Never commit your `.env` file to Git! It's already in `.gitignore`.

3. **Configure Firebase:**
   - Update `src/firebase.js` with your Firebase config
   - Enable Email/Password authentication in Firebase Console
   - Set up Firestore database

4. **Run the dev server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to the URL shown (usually http://localhost:5173)

## 🏗️ Architecture

- **Frontend**: React + Vite
- **AI**: Google Gemini API (gemini-2.5-flash, gemini-2.5-pro)
- **Backend**: Firebase (Auth, Firestore)
- **Styling**: CSS with modern gradients and animations

## 📁 Project Structure

```
src/
├── components/       # React components
├── features/        # Feature modules (AI agents)
├── pages/           # Page components
├── services/        # API clients (Gemini)
├── utils/           # Utilities (streak, predictions)
├── i18n/            # Internationalization
└── firebase.js      # Firebase configuration
```

## 🔑 Required Environment Variables

- `VITE_GEMINI_API_KEY`: Your Google Gemini API key

## 📝 Notes

- The app uses **real AI integration** with Google Gemini API
- All AI features are fully functional (not mocked)
- User data is isolated per user (multi-user safe)
- Includes offline fallback via localStorage

## 🎯 Tech Stack

- React 18
- Vite
- Firebase (Auth, Firestore)
- Google Gemini API
- CSS3 (no framework dependencies)

---

Built with ❤️ for students • Powered by AI 🚀
