import { useState, useEffect, useRef } from 'react';
import { useChromeStorage } from './useChromeStorage';
import { STTTranscriptSegment, STTProvider } from '../lib/stt/types';
import { WebSpeechSTTProvider } from '../lib/stt/WebSpeechSTTProvider';
import { DeepgramSTTProvider } from '../lib/stt/DeepgramSTTProvider';
import { GeminiAIProvider } from '../lib/ai/GeminiAIProvider';
import { OpenAIAIProvider } from '../lib/ai/OpenAIAIProvider';
import { MockAIProvider } from '../lib/ai/MockAIProvider';

declare const chrome: any;

export function useMeetingRecorder() {
  const [recordingState, setRecordingState] = useChromeStorage<'IDLE' | 'RECORDING' | 'PROCESSING'>('recordingState', 'IDLE');
  const [activeMeetingName, setActiveMeetingName] = useChromeStorage<string>('activeMeetingName', '');
  const [transcript, setTranscript] = useChromeStorage<STTTranscriptSegment[]>('transcript', []);
  const [interimSegment, setInterimSegment] = useChromeStorage<STTTranscriptSegment | null>('interimSegment', null);
  const [recordingStartTime] = useChromeStorage<number | null>('recordingStartTime', null);
  const [errorMessage, setErrorMessage] = useChromeStorage<string | null>('errorMessage', null);

  // References to keep active media nodes alive across React renders
  const tabStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sttProviderRef = useRef<STTProvider | null>(null);

  const startRecording = async () => {
    setErrorMessage(null);
    try {
      // 1. Load settings at the beginning
      const { settings = {} } = await chrome.storage.local.get('settings');
      const includeMic = settings.includeMic !== false; // default is true
      const sttProviderType = settings.sttProvider || 'webspeech';
      const language = settings.language || 'en-US';
      const deepgramKey = settings.deepgramKey || '';

      // 2. Fetch active tab name to use as default meeting title
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const defaultMeetingName = activeTab?.title || 'Meeting Session';

      // 3. Capture display media (tab audio) using modern getDisplayMedia API.
      // This displays the built-in browser picker (Entire Screen / Window / Chrome Tab).
      const tabStream = await navigator.mediaDevices.getDisplayMedia({
        video: true, // required by specification
        audio: true, // requests tab/system audio capture
      });
      tabStreamRef.current = tabStream;

      // Stop and release the video tracks immediately (we only need the audio)
      tabStream.getVideoTracks().forEach((track) => track.stop());

      // Validate that the user checked "Share audio" in the picker
      if (tabStream.getAudioTracks().length === 0) {
        tabStream.getTracks().forEach((t) => t.stop());
        throw new Error('No audio selected. Please ensure you check the "Share audio" checkbox in Chrome\'s sharing dialog.');
      }

      // 4. Capture microphone stream if enabled.
      // If microphone capture fails (e.g. denied or unavailable), we log a warning
      // and continue recording the tab audio anyway, rather than failing the process.
      let micStream: MediaStream | null = null;
      if (includeMic) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          micStreamRef.current = micStream;
        } catch (e: any) {
          console.warn('Microphone access denied or unavailable. Recording tab audio only.', e);
        }
      }

      // 5. Mix streams using AudioContext
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioCtxRef.current = audioCtx;

      const tabSource = audioCtx.createMediaStreamSource(tabStream);
      const mixedDestination = audioCtx.createMediaStreamDestination();

      // Route tab audio to mixed destination (transcription engine only)
      tabSource.connect(mixedDestination);

      // Route mic audio to mixed destination if available
      if (micStream) {
        const micSource = audioCtx.createMediaStreamSource(micStream);
        micSource.connect(mixedDestination);
      }

      const mixedStream = mixedDestination.stream;

      const sttOptions = {
        apiKey: sttProviderType === 'deepgram' ? deepgramKey : undefined,
        language,
        onTranscriptUpdate: (segment: STTTranscriptSegment) => {
          if (segment.isFinal) {
            setTranscript((prev) => [...prev, segment]);
            setInterimSegment(null);
          } else {
            setInterimSegment(segment);
          }
        },
        onError: (err: string) => {
          setErrorMessage(err);
          stopRecordingInternal();
        },
      };

      let sttProvider: STTProvider;
      if (sttProviderType === 'deepgram') {
        sttProvider = new DeepgramSTTProvider(sttOptions);
      } else {
        sttProvider = new WebSpeechSTTProvider(sttOptions);
      }
      sttProviderRef.current = sttProvider;

      // Start the speech-to-text transcription engine on the mixed stream
      await sttProvider.start(mixedStream);

      // 6. Update storage states
      await chrome.storage.local.set({
        recordingState: 'RECORDING',
        activeMeetingName: defaultMeetingName,
        transcript: [],
        interimSegment: null,
        recordingStartTime: Date.now(),
        errorMessage: null,
      });
    } catch (err: any) {
      console.error('Failed to start capture:', err);
      setErrorMessage(err.message || 'Failed to start meeting capture.');
      stopRecordingInternal();
    }
  };

  const stopRecordingInternal = () => {
    // Stop speech recognition
    if (sttProviderRef.current) {
      try {
        sttProviderRef.current.stop();
      } catch (e) { }
      sttProviderRef.current = null;
    }
    // Stop all media tracks to release camera/mic indicators
    if (tabStreamRef.current) {
      tabStreamRef.current.getTracks().forEach((t) => t.stop());
      tabStreamRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    // Close AudioContext
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) { }
      audioCtxRef.current = null;
    }
  };

  const stopRecording = async () => {
    if (recordingState !== 'RECORDING') return;

    // Set state to processing so UI loads the loaders
    await chrome.storage.local.set({
      recordingState: 'PROCESSING',
      interimSegment: null,
    });

    const { recordingStartTime: startTime, activeMeetingName: meetName, transcript: fullTranscript } =
      await chrome.storage.local.get(['recordingStartTime', 'activeMeetingName', 'transcript']);

    const startT = startTime || Date.now();
    const durationMs = Date.now() - startT;
    const durationSec = Math.floor(durationMs / 1000);
    const durationStr = formatDuration(durationSec);

    // Stop active audio nodes
    stopRecordingInternal();

    // Trigger AI Notes Extraction
    let notes = null;
    let notesError = null;

    const transcriptText = fullTranscript
      .map((seg: STTTranscriptSegment) => `[${seg.timestamp}] ${seg.speaker}: ${seg.text}`)
      .join('\n');

    if (transcriptText.trim().length > 0) {
      try {
        const { settings = {} } = await chrome.storage.local.get('settings');
        const aiProviderType = settings.aiProvider || 'mock';
        let aiProvider;

        if (aiProviderType === 'gemini') {
          aiProvider = new GeminiAIProvider();
        } else if (aiProviderType === 'openai') {
          aiProvider = new OpenAIAIProvider();
        } else {
          aiProvider = new MockAIProvider();
        }

        const apiKey = aiProviderType === 'gemini' ? settings.geminiKey : settings.openaiKey;
        notes = await aiProvider.generateNotes(transcriptText, apiKey);
      } catch (err: any) {
        console.error('AI Notes Generation failed:', err);
        notesError = err.message || 'Unknown AI error occurred.';
      }
    } else {
      notesError = 'No speech transcript was captured to generate notes from.';
    }

    // Save the meeting to history log
    const newMeeting = {
      id: Date.now().toString(),
      title: meetName || 'Untitled Session',
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      duration: durationStr,
      transcript: fullTranscript,
      notes: notes,
      error: notesError,
    };

    const { history = [] } = await chrome.storage.local.get('history');
    await chrome.storage.local.set({
      history: [newMeeting, ...history],
      recordingState: 'IDLE',
      activeMeetingName: '',
      transcript: [],
      recordingStartTime: null,
      activeMeetingId: newMeeting.id, // Focus view on this log
    });
  };

  function formatDuration(totalSecs: number): string {
    const minutes = Math.floor(totalSecs / 60);
    const seconds = totalSecs % 60;

    const minStr = String(minutes).padStart(2, '0');
    const secStr = String(seconds).padStart(2, '0');

    return `${minStr}:${secStr}`;
  }

  // Cleanup on unmount (e.g. if the user closes the side panel)
  useEffect(() => {
    return () => {
      stopRecordingInternal();
    };
  }, []);

  return {
    recordingState,
    activeMeetingName,
    transcript,
    interimSegment,
    recordingStartTime,
    errorMessage,
    startRecording,
    stopRecording,
    setErrorMessage,
  };
}
