
# 🚀 Pro Game Zone Management System

A high-performance command dashboard for gaming zones, optimized for mobile, tablet, and PC. This app is built with **Next.js**, **Tailwind CSS**, and **Firebase**.

## 🛠 Services Used & Costs

This project is designed to run entirely on **Free Tiers** for small to medium usage.

| Service | Usage | Required? | Free Tier? |
|---------|-------|-----------|------------|
| **Firebase Firestore** | Database for sessions, history, and ledgers. | **Required** | ✅ Yes (Spark Plan) |
| **Firebase Auth** | Infrastructure for user sessions (internal). | **Required** | ✅ Yes (Spark Plan) |
| **Google Gemini AI** | Powering the AI Performance Insights. | Optional | ✅ Yes (via AI Studio) |
| **Vercel** | Hosting platform for the website. | Optional | ✅ Yes (Hobby Plan) |

## 🔑 Environment Variables

To run this project, you must set the following environment variables. You can get these from your **Firebase Console** (Project Settings > General > Your Apps > Web App).

| Variable Name | Purpose | Required? |
|---------------|---------|-----------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API Key for client connection. | **Required** |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Auth domain for Firebase services. | **Required** |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Your Firebase Project unique ID. | **Required** |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Cloud storage bucket reference. | **Required** |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | ID for cloud messaging services. | **Required** |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | The specific ID for your Web App. | **Required** |
| `GEMINI_API_KEY` | API Key for Google Gemini AI features. | Optional |

## 📥 How to Export Your Code
1. **Copy Files**: Copy all files from this project into a new folder on your local computer.
2. **Initialize Git**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```
3. **Push to GitHub**: Create a new repository on GitHub and push your local code there.

## 🌐 Deployment Instructions (Vercel + Firebase Free Tier)

### Step 1: Set up Firebase (Free)
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add Project"** and create a new project (e.g., "ProGameZone").
3. **Firestore**: Click "Firestore Database" in the sidebar, click **"Create Database"**, and choose **"Start in test mode"** (you can update rules later).
4. **App Registration**: Click the **Web icon (</>)** on the project overview page. Register the app (e.g., "Web Dashboard").
5. **Config**: Copy the `firebaseConfig` object values. You will need these for your environment variables.

### Step 2: Deploy to Vercel (Free)
1. Sign in to [Vercel](https://vercel.com/) with your GitHub account.
2. Click **"Add New" > "Project"**.
3. Import your GitHub repository.
4. **Environment Variables**: Expand the "Environment Variables" section and add each variable from the table above using the values from your Firebase Config.
5. Click **"Deploy"**.

### Step 3: PWA Support (Install on Home Screen)
Once deployed, open your Vercel URL on any mobile device:
- **iPhone/iPad**: Tap **Share** > **"Add to Home Screen"**.
- **Android**: Tap the **Three Dots** > **"Install App"**.

## 🛠 Project Structure
- `src/app`: Next.js pages and layouts.
- `src/components`: UI components (ShadCN).
- `src/lib/store.ts`: Firebase data logic and shared staff synchronization.
- `src/ai`: Genkit AI flows for performance summaries.
