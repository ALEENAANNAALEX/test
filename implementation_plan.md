# Implementation Plan - Virtual Try-On Web App

## Goal
Develop a secure web application that acts as a virtual try-on simulation. Users can capture or upload a photo, and the application will apply a specific "Support Small Business" T-shirt onto the user using the OpenAI API.

## User Review Required
> [!IMPORTANT]
> **OpenAI API Limitation**: The user requested to use "OpenAI API image generation" for the try-on effect. The specific endpoint for this is `v1/images/edits` (DALL-E 2), which takes an image, a mask, and a prompt. DALL-E 2 has known limitations with generating legible text. The "SUPPORT SMALL BUSINESS" logo might not be rendered perfectly by the AI.
>
> **Mitigation Strategy**: The application will implement a **Hybrid Approach**:
> 1. **Primary AI Mode**: Uses OpenAI's `edits` endpoint to generate the shirt physically on the person (realistic folds/lighting) based on a text prompt.
> 2. **Fallback/preview Visual**: Uses a client-side Overlay (Canvas) to stick the exact PNG onto the user using Body Pose Detection. This ensures the user *can* see the correct logo if the AI fails.

## Key Features
1. **Image Input**: Webcam capture and File Upload.
2. **Body Detection**: Use `MP (MediaPipe) Pose` or similar to detect user landmarks (shoulders, hip) to:
    - Automatically create a "mask" for the OpenAI API (erasing the user's current shirt).
    - Position the overlay image.
3. **OpenAI Integration**: Secure Node.js backend to handle the `sk-...` key and call `v1/images/edits`.
4. **Security**:
    - API Key stored in environment variables (server-side).
    - Input validation (file types, size).
    - CORS configuration.

## Architecture
The project will be a monorepo containing:
- `client/`: React + Vite + TailwindCSS application.
- `server/`: Node.js + Express server.

### Tech Stack
- **Frontend**: React, Vite, TailwindCSS, `react-webcam`, `@mediapipe/pose`, `axios`.
- **Backend**: Node.js, Express, `openai`, `multer` (for handling file uploads), `dotenv`.

## Proposed Changes

### Project Structure
#### [NEW] [server/index.js](file:///c:/Users/abyjo/OneDrive/Desktop/cloth/server/index.js)
- Express server setup.
- `/api/generate-try-on` endpoint.
- Handles image + mask upload from client.
- Calls OpenAI API.
- Returns generated image URL.

#### [NEW] [client/src/App.jsx](file:///c:/Users/abyjo/OneDrive/Desktop/cloth/client/src/App.jsx)
- Main UI layout.
- State management for "Capture" vs "Upload".

#### [NEW] [client/src/components/CameraCapture.jsx](file:///c:/Users/abyjo/OneDrive/Desktop/cloth/client/src/components/CameraCapture.jsx)
- Webcam component with "Capture" button.

#### [NEW] [client/src/components/ImageProcessor.jsx](file:///c:/Users/abyjo/OneDrive/Desktop/cloth/client/src/components/ImageProcessor.jsx)
- Handles the logic for:
    1. Displaying the user image.
    2. Running MediaPipe to find the Torso.
    3. Generating a binary mask (transparent torso, opaque background).
    4. Sending data to the backend.

#### [NEW] [README.md](file:///c:/Users/abyjo/OneDrive/Desktop/cloth/README.md)
- Instructions to run.
- Description of approach and limitations.

## Verification Plan
### Automated Tests
- None (Visual prototype).
### Manual Verification
1.  **Setup**:
    - Create `.env` in `server/` with the provided API Key.
    - Run `npm install` in both client and server.
    - Start server (`node index.js`) and client (`npm run dev`).
2.  **Test Flows**:
    - **Upload**: Upload a photo of a person. Verify the app detects the body and generates a result.
    - **Camera**: Snap a photo. Verify the same.
    - **Security**: Check Network tab to ensure API key is NOT exposed to client. Check that invalid files are rejected.
3.  **Visual Quality**:
    - Assess how well the "Support Small Business" shirt looks on the generated image.
