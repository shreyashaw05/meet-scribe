# MeetScribe

MeetScribe is a browser extension that acts as a real-time AI assistant for capturing, transcribing, and summarizing meetings in Google Meet, Microsoft Teams, and Zoom Web. Built using WXT, React, TypeScript, and Tailwind CSS, it operates as a Chrome Side Panel.

## APIs and Services Used

- Deepgram API: Real-time, low-latency audio transcription over WebSockets. Handles mixed audio streams (microphone + tab audio).
- Web Speech API: Browser-native transcription service used as a free, local fallback for microphone-only transcription.
- Google Gemini API (Gemini 1.5 Flash): Generates structured notes, key decisions, action items, and summaries from transcripts.
- OpenAI API: Alternative LLM provider option for generating meeting summaries.
- jsPDF: Client-side library to generate and download formatted PDF reports.

## Application Flow

1. Start: The user clicks "Start Recording" in the Side Panel. The extension prompts the user via Chrome's native capture dialog (getDisplayMedia) to share tab audio, and optionally requests microphone access (getUserMedia).
2. Audio Processing and Mixing: The extension uses the Web Audio API (AudioContext) to mix the tab audio and microphone audio into a single stream.
3. Transcription: The mixed audio stream is sent in real-time to Deepgram via WebSockets (or transcribed locally using Web Speech API). The live transcript is displayed in the Side Panel.
4. AI Notes Generation: When the user stops recording, the complete transcript is sent to the selected AI provider (Gemini, OpenAI, or Mock provider) with a structured prompt.
5. Storage: All meeting history, transcripts, generated notes, and API settings are written to local extension storage (chrome.storage.local).
6. Download: Users can export the generated summaries and transcripts as formatted Markdown or PDF files.
