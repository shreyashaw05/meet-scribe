import { STTProvider, STTOptions, STTTranscriptSegment } from './types';

export class WebSpeechSTTProvider implements STTProvider {
  private recognition: any = null;
  private options: STTOptions;
  private isRunning: boolean = false;
  private startTime: number = 0;

  constructor(options: STTOptions) {
    this.options = options;
  }

  async start(stream: MediaStream): Promise<void> {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.options.onError('Speech recognition is not supported in this browser environment.');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.options.language || 'en-US';
    this.startTime = Date.now();
    this.isRunning = true;

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptText = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptText;
        } else {
          interimTranscript += transcriptText;
        }
      }

      const text = finalTranscript || interimTranscript;
      if (!text.trim()) return;

      const elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
      const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
      const seconds = String(elapsedSeconds % 60).padStart(2, '0');
      const timestamp = `${minutes}:${seconds}`;

      this.options.onTranscriptUpdate({
        text: text.trim(),
        speaker: 'Speaker (Mic)',
        timestamp,
        isFinal: finalTranscript !== '',
      });
    };

    this.recognition.onerror = (event: any) => {
      if (event.error === 'aborted') return;
      this.options.onError(`Web Speech API Error: ${event.error}`);
    };

    this.recognition.onend = () => {
      if (this.isRunning) {
        try {
          this.recognition.start();
        } catch (e) {
          console.error('Failed to restart speech recognition:', e);
        }
      }
    };

    try {
      this.recognition.start();
    } catch (error: any) {
      this.options.onError(`Failed to initialize Speech Recognition: ${error.message}`);
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.error('Error stopping speech recognition:', e);
      }
      this.recognition = null;
    }
  }
}
