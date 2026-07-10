# MeetScribe

MeetScribe is a browser extension that acts as a real-time AI assistant for capturing, transcribing, and summarizing meetings in Google Meet, Microsoft Teams, and Zoom Web. Built as a Chrome Side Panel, it mixes microphone audio and browser tab audio, transcribes the mixed stream in real-time, and generates structured, professional notes using Gemini or OpenAI.

---

## Project Overview

MeetScribe helps professionals capture every detail of their virtual meetings without manual note-taking. It runs entirely inside the browser's side panel, providing a non-intrusive, live transcription and immediate summarization interface.

### How it works:
1. **Initiation**: The user clicks "Start Recording" in the Side Panel. The browser prompts the user via Chrome's native capture dialog (`getDisplayMedia`) to share the meeting tab's audio.
2. **Audio Mixing**: Using the Web Audio API (`AudioContext`), MeetScribe mixes the browser tab audio (other participants) with the user's local microphone audio (`getUserMedia`) into a unified mono stream.
3. **Real-time STT**: The mixed stream is transmitted via WebSockets to Deepgram for low-latency transcription, displaying live words as they are spoken. Alternatively, a free, browser-native Web Speech API fallback captures microphone-only speech.
4. **AI Processing**: When recording ends, the full transcript is structured and sent to a selected AI LLM provider (Google Gemini 2.5 Flash, OpenAI, or a Mock generator).
5. **Local Storage**: Completed meeting sessions, transcripts, AI summaries, and settings are saved locally to Chrome extension storage.
6. **Export**: Summaries and transcripts can be exported instantly to styled PDF files or Markdown documents.

---

## Tech Stack

MeetScribe is built on a modern, developer-friendly client-side stack:

*   **Extension Framework**: [WXT](https://wxt.dev/) (Next-gen Web Extension Framework)
*   **UI Library**: [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (using `@tailwindcss/vite`)
*   **Speech-to-Text**:
    *   **Deepgram API**: WebSocket real-time audio transcription (supports mixed tab + microphone audio)
    *   **Web Speech API**: Browser-native transcription (free local fallback, microphone-only)
*   **Large Language Models (LLMs)**:
    *   **Google Gemini API**: Gemini 2.5 Flash (default, structured JSON outputs)
    *   **OpenAI API**: Alternative LLM summarizer
    *   **Mock AI**: Local provider for offline testing and development
*   **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF) for client-side exports

---

## Environment Variables & Security

A `.env` file template is included in the project root:

```env
DEEPGRAM_ENV=your_deepgram_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### Why must users/developers provide their own API Keys?

Unlike backend-driven apps, browser extensions execute fully on the client side, meaning any hardcoded API keys can be easily extracted from the built files. Requiring users to provide their own keys protects developer credentials from theft and avoids massive centralized API billing. It also ensures data privacy, as keys are saved locally in the browser storage (`chrome.storage.local`) and interact directly with the official API endpoints.

> [!IMPORTANT]
> To run the extension, users should go to the **Settings** tab in the side panel and input their own credentials for **Deepgram** and **Gemini/OpenAI**.

---

## Setup and Installation

Follow these steps to set up MeetScribe locally for development:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Install Dependencies
Clone the repository and run:
```bash
npm install
```

### 3. Run Development Mode
Start the development server:
```bash
npm run dev
```
WXT will build the extension and launch a separate Chrome browser window with the extension pre-installed. The console will support hot module replacement (HMR).

### 4. Build for Production
To build the extension for deployment:
```bash
npm run build
```
This generates a production-ready package inside the `.output/chrome-mv3` folder.

### 5. Manual Chrome Installation (Loading Unpacked)
If you want to load the built extension into your personal Chrome browser:
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Toggle the **Developer mode** switch in the top-right corner.
3. Click on the **Load unpacked** button in the top-left corner.
4. Select the `.output/chrome-mv3` directory inside the project folder.

---

## Assumptions and Limitations

Please read the following constraints carefully before using MeetScribe:

### 1. Tab Capture and Audio Mixing Constraints
MeetScribe mixes browser tab audio with microphone input to capture all participants. This introduces the following constraints:
* **Audio Sharing Prompt**: Chrome requires a native screen-sharing prompt every time you start recording. You must select the specific **"Chrome Tab"** and check the **"Share audio"** checkbox. If left unchecked, only your microphone will be captured.
* **Simultaneous Speaking**: Because the tab audio and microphone audio are mixed into a single mono stream before being sent to the transcription engine, the engine cannot perform speaker separation on overlapping voices. If multiple people speak at the same time, only the dominant speaker is transcribed, or the output becomes garbled.

### 2. Web Speech Fallback Limitation
If you do not have a Deepgram API Key:
* The extension falls back to the browser-native **Web Speech API**.
* This API **only** records and transcribes the microphone input. It is incapable of reading the browser's mixed AudioContext streams, meaning it **cannot** transcribe other participants on the meeting.

### 3. Storage and Persistence
* **No Cloud Sync**: All recorded transcripts, meeting files, summaries, and API keys are stored in the client-side `chrome.storage.local` store. They are not uploaded to any database.
* **Data Loss risk**: Clearing browser cache/cookies, clearing extension storage, or uninstalling the extension will permanently delete all meeting history and settings.
* **Storage limits**: Chrome local storage has standard memory limitations. Extremely long meetings or massive session histories may fill up storage quickly (though exporting transcripts as PDF/Markdown is encouraged).
