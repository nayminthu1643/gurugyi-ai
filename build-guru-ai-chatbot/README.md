# ဂုရုကြီး (Guru Gyi) - AI Assistant

A modern, futuristic AI chatbot powered by Google Gemini, featuring a neon-styled UI and a secure backend.

## Features

- **Futuristic UI**: Dark theme, neon glows, smooth animations.
- **Smart AI**: Powered by Google Gemini 1.5 Flash.
- **Secure Backend**: API keys are hidden server-side.
- **Admin Panel**: Configure system prompts, API keys, and view chat logs.
- **Rich Text**: Markdown support, syntax highlighting for code.
- **Responsive**: Works on mobile and desktop.

## Project Structure

- `src/`: React frontend code.
- `api/`: Vercel Serverless Functions (Backend).
- `dist/`: Built frontend assets.

## Setup Instructions

### 1. Prerequisites
- Node.js installed.
- A Google Gemini API Key.

### 2. Local Development
To run the frontend:
```bash
npm install
npm run dev
```
*Note: The backend API functions in `api/` require Vercel environment or a compatible runner (like `vercel dev`) to work locally. Standard `vite` only serves the frontend.*

To run full stack locally:
```bash
npm i -g vercel
vercel dev
```

### 3. Deployment on Vercel

1.  Push this code to a GitHub repository.
2.  Import the project into Vercel.
3.  Vercel will automatically detect Vite and the `api` folder.
4.  **Environment Variables**:
    *   Set `GEMINI_API_KEY` in Vercel Project Settings for the initial setup (optional, can also be set via Admin Panel).
5.  Deploy!

## Admin Panel
- Click the "Settings" (Gear) icon in the header.
- Default Password: `King@1234`
- You can change the System Prompt and API Key here.
- **Security**: Block/Unblock users by IP address.

## Technologies
- React, Tailwind CSS, Framer Motion
- Google Gemini API
- Vercel Serverless Functions
