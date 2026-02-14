<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1gGJ1PRAIb01-K1EX1oFaxQErLgqq-uUj

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Production Deployment Notes

### Tailwind CSS
For production deployment, install Tailwind CSS locally instead of using the CDN:
1. Install dependencies: `npm install -D tailwindcss postcss autoprefixer`
2. Initialize: `npx tailwindcss init -p`
3. Configure `tailwind.config.js` and `postcss.config.js`
4. Import in your main CSS file: `@tailwind base; @tailwind components; @tailwind utilities;`
5. Remove the CDN script from `index.html`

### Firebase Configuration
For Firebase authentication to work properly in production:
1. Go to Firebase Console → Authentication → Settings
2. Add your production domain to the "Authorized domains" list
3. For example, if deploying to `https://yourdomain.com`, add `yourdomain.com` to the list
4. Also update the Firebase project settings to allow the domain for OAuth redirects

### Environment Variables
Make sure to set the GEMINI_API_KEY environment variable in your hosting platform:
```bash
GEMINI_API_KEY=your_api_key_here
```
