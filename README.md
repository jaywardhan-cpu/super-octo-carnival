<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1k5jC38oAjIP6oBWyDkVruw3N9DjLUdXM

## Run Locally

**Prerequisites:** Node.js (LTS) and a Gemini API key (for local testing only).

1. Install dependencies:
   `npm install`
2. Create a `.env.local` file in the project root and add:
   `VITE_GEMINI_API_KEY=YOUR_API_KEY_HERE`
3. Run the app:
   `npm run dev`
4. Open the printed `http://localhost:xxxx` URL in a Chromium-based browser and allow microphone access.

> **Note:** This project is a client-side demo. Do **not** use your production Gemini key in a public deployment without adding a backend or proper key protection.
