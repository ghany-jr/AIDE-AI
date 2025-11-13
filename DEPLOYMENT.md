# 🚀 Deployment Guide

## Quick Deploy to Vercel (Recommended)

### Prerequisites
- GitHub account
- Vercel account (free tier works)
- Firebase project set up
- Gemini API key

### Steps

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure environment variables:
     - `VITE_GEMINI_API_KEY`: Your Gemini API key
   - Click "Deploy"

3. **Configure Firebase:**
   - Add your Vercel domain to Firebase authorized domains
   - Firebase Console → Authentication → Settings → Authorized domains

### Environment Variables

Add these in Vercel dashboard:
```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

---

## Deploy to Netlify

1. **Push to GitHub** (same as above)

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Add environment variables:
     - `VITE_GEMINI_API_KEY`: Your Gemini API key

3. **Configure Firebase** (same as Vercel)

---

## Build Locally

```bash
npm run build
```

Output will be in `dist/` folder. You can serve it with:
```bash
npm run preview
```

---

## Firebase Configuration

### Required Setup:
1. **Authentication:**
   - Enable Email/Password authentication
   - Add your deployment domain to authorized domains

2. **Firestore:**
   - Create database in test mode (or set up security rules)
   - Recommended security rules:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         
         match /dailyChallenges/{challengeId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
         
         match /lessonProgress/{lessonId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
       
       match /lessonTopics/{topicId} {
         allow read: if true;
         allow write: if false;
       }
     }
   }
   ```

3. **Storage** (if needed):
   - Enable Firebase Storage
   - Set up bucket rules

---

## Troubleshooting

### Common Issues:

1. **API Key not working:**
   - Check environment variable name (must start with `VITE_`)
   - Restart dev server after adding `.env` file
   - Check Vercel/Netlify environment variables

2. **Firebase errors:**
   - Verify Firebase config in `src/firebase.js`
   - Check authorized domains in Firebase Console
   - Ensure Firestore is enabled

3. **Build fails:**
   - Run `npm install` locally first
   - Check for TypeScript errors (if using TS)
   - Verify all dependencies are in `package.json`

---

## Performance Tips

1. **Enable Firebase Hosting** (optional):
   - Can host static assets on Firebase CDN
   - Better performance for global users

2. **Optimize Images:**
   - Compress images in `public/` folder
   - Use WebP format when possible

3. **Enable Caching:**
   - Vercel/Netlify handle this automatically
   - Consider service worker for offline support

---

## Security Checklist

- ✅ API keys in environment variables (not in code)
- ✅ Firebase security rules configured
- ✅ HTTPS enabled (automatic on Vercel/Netlify)
- ✅ Input validation on client side
- ✅ Error messages don't expose sensitive info

---

## Monitoring

Consider adding:
- **Sentry** for error tracking
- **Google Analytics** for usage stats
- **Firebase Analytics** (already integrated)

---

## Support

For issues, check:
- Firebase Console logs
- Vercel/Netlify build logs
- Browser console errors

