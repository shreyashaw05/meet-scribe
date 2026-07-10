# MeetScribe 🎙️

MeetScribe is a browser extension that acts as a real-time AI assistant for capturing, transcribing, and summarizing meetings in Google Meet, Microsoft Teams, and Zoom Web. Built as a Chrome Side Panel, it mixes microphone audio and browser tab audio, transcribes the mixed stream in real-time, and generates structured, professional notes using Gemini or OpenAI.

---

## 🚀 Project Overview

MeetScribe helps professionals capture every detail of their virtual meetings without manual note-taking. It runs entirely inside the browser's side panel, providing a non-intrusive, live transcription and immediate summarization interface.

### How it works:
1. **Initiation**: The user clicks "Start Recording" in the Side Panel. The browser prompts the user via Chrome's native capture dialog (`getDisplayMedia`) to share the meeting tab's audio.
2. **Audio Mixing**: Using the Web Audio API (`AudioContext`), MeetScribe mixes the browser tab audio (other participants) with the user's local microphone audio (`getUserMedia`) into a unified mono stream.
3. **Real-time STT**: The mixed stream is transmitted via WebSockets to Deepgram for low-latency transcription, displaying live words as they are spoken. Alternatively, a free, browser-native Web Speech API fallback captures microphone-only speech.
4. **AI Processing**: When recording ends, the full transcript is structured and sent to a selected AI LLM provider (Google Gemini 2.5 Flash, OpenAI, or a Mock generator).
5. **Local Storage**: Completed meeting sessions, transcripts, AI summaries, and settings are saved locally to Chrome extension storage.
6. **Export**: Summaries and transcripts can be exported instantly to styled PDF files or Markdown documents.

---

## 🛠️ Tech Stack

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

## 🔑 Environment Variables & Security

A `.env` file template is included in the project root:

```env
DEEPGRAM_ENV=your_deepgram_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### Why must users/developers provide their own API Keys?

Unlike typical web applications where secrets are hidden behind a secure server, **browser extensions run entirely client-side inside the user's browser**. 

1. **Security & Exposure Risks**: 
   * Any API key hardcoded in the source code or bundled at build-time is shipped directly to the user's machine. 
   * Anyone downloading the extension can inspect the packaged JavaScript source files or monitor local network requests to steal developer-provided credentials.
2. **Usage Rates & API Billing**: 
   * Services like Deepgram, Gemini, and OpenAI charge per token or audio minute.
   * If the extension shared a single hardcoded developer key, the developer would incur unlimited financial liability, and the API would quickly hit rate limits—making the extension fail for all users.
3. **Data Privacy**:
   * Storing keys in Chrome's local storage (`chrome.storage.local`) ensures that credentials stay local to the user's browser.
   * Transcription audio data and text prompts are sent directly from the user's browser to the AI service endpoints; there is no third-party intermediary server.

> [!IMPORTANT]
> To run the extension, users should go to the **Settings** tab in the side panel and input their own credentials for **Deepgram** and **Gemini/OpenAI**.

---

## ⚙️ Setup and Installation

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

## ⚠️ Assumptions and Limitations

Please read the following constraints carefully before using MeetScribe:

### 1. Tab Capture Dialog Requirement
MeetScribe mixes browser tab audio with microphone input to capture other participants. Due to browser sandboxing and privacy regulations:
* Chrome requires a native screen-sharing prompt every time you start recording.
* **Important**: You must select the specific **"Chrome Tab"** tab (e.g., Google Meet tab), and you **must check the "Share audio" checkbox** at the bottom-left of the dialog. Failing to check this box means only your microphone will be captured, and you won't hear other meeting participants in the transcription.

### 2. Web Speech Fallback Limitation
If you do not have a Deepgram API Key:
* The extension falls back to the browser-native **Web Speech API**.
* This API **only** records and transcribes the microphone input. It is incapable of reading the browser's mixed AudioContext streams, meaning it **cannot** transcribe other participants on the meeting.

### 3. Storage and Persistence
* **No Cloud Sync**: All recorded transcripts, meeting files, summaries, and API keys are stored in the client-side `chrome.storage.local` store. They are not uploaded to any database.
* **Data Loss risk**: Clearing browser cache/cookies, clearing extension storage, or uninstalling the extension will permanently delete all meeting history and settings.
* **Storage limits**: Chrome local storage has standard memory limitations. Extremely long meetings or massive session histories may fill up storage quickly (though exporting transcripts as PDF/Markdown is encouraged).

### 4. WebSocket and Network Dependability
* Real-time STT streaming via Deepgram uses persistent WebSocket connections.
* Any network disruption, VPN disconnect, or packet loss can cause the WebSocket to close, interrupting transcription for that portion of the meeting.
