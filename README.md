# Virtual Try-On Application

A secure web application that allows users to try on a "Support Small Business" T-shirt using AI and Computer Vision.

## Features
- **Webcam Capture & Image Upload**: Easy input methods.
- **Smart Overlay (Instant)**: Uses MediaPipe Pose Detection to align the shirt perfectly on your body in real-time.
- **AI Generation (Premium)**: Uses OpenAI DALL-E 2 (`v1/images/edits`) to realistically render the shirt on your photo (lighting, folds, etc.).
- **Security**: API Keys are protected on the backend. Input validation included.

## Prerequisites
- Node.js (v18+)
- OpenAI API Key (Configured in `server/.env`)

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, MediaPipe Pose
- **Backend**: Node.js, Express, OpenAI SDK

## Installation & Running

1. **Install Dependencies**
   ```bash
   # Server
   cd server
   npm install

   # Client
   cd ../client
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the `server/` directory:
   ```bash
   cd server
   # Create .env file with:
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   ```

3. **Start the Application**
   You need two terminals.

   **Terminal 1 (Server):**
   ```bash
   cd server
   node index.js
   ```
   (Server runs on http://localhost:3000)

   **Terminal 2 (Client):**
   ```bash
   cd client
   npm run dev
   ```
   (Client runs on http://localhost:5173)

3. **Usage**
   - Open http://localhost:5173.
   - Click "Use Camera" or Upload a photo.
   - **Preview**: You will see the shirt overlay immediately.
   - **AI Generate**: Click "Generate with AI" to use OpenAI (takes ~10-15s).

## Notes & Limitations
- **OpenAI DALL-E 2 Text**: The current DALL-E model struggles with rendering small, specific text like "SUPPORT SMALL BUSINESS". The AI-generated result might have garbled text.
- **Solution**: We provide a **Hybrid Mode**. The default view uses a high-quality Canvas overlay which guarantees the text is perfect. The AI mode is available for creative/lighting effects.
- **Body Detection**: MediaPipe runs client-side for privacy and speed.
