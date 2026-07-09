import { STTProvider, STTOptions, STTTranscriptSegment } from './types';

export class DeepgramSTTProvider implements STTProvider {
  private socket: WebSocket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private options: STTOptions;
  private startTime: number = 0;

  constructor(options: STTOptions) {
    this.options = options;
  }

  async start(stream: MediaStream): Promise<void> {
    if (!this.options.apiKey) {
      this.options.onError('Deepgram API Key is required for tab recording.');
      return;
    }

    const socketUrl = 'wss://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&interim_results=true';
    
    try {
      this.socket = new WebSocket(socketUrl, ['token', this.options.apiKey]);
    } catch (e: any) {
      this.options.onError(`Failed to establish WebSocket connection: ${e.message}`);
      return;
    }

    this.startTime = Date.now();

    this.socket.onopen = () => {
      console.log('Deepgram WebSocket connection established.');
      this.startRecording(stream);
    };

    this.socket.onmessage = (messageEvent) => {
      try {
        const data = JSON.parse(messageEvent.data);
        const alternatives = data.channel?.alternatives?.[0];
        const transcript = alternatives?.transcript;
        const isFinal = data.is_final;

        if (transcript && transcript.trim() !== '') {
          const elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
          const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
          const seconds = String(elapsedSeconds % 60).padStart(2, '0');
          const timestamp = `${minutes}:${seconds}`;

          this.options.onTranscriptUpdate({
            text: transcript,
            speaker: 'Participant',
            timestamp,
            isFinal,
          });
        }
      } catch (err: any) {
        console.error('Error parsing Deepgram message:', err);
      }
    };

    this.socket.onerror = (err) => {
      console.error('Deepgram WebSocket error:', err);
      this.options.onError('Deepgram WebSocket encountered an error.');
    };

    this.socket.onclose = (event) => {
      console.log('Deepgram WebSocket closed:', event.reason);
    };
  }

  private startRecording(stream: MediaStream) {
    let mimeType = 'audio/webm';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'audio/webm;codecs=opus';
    }
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = ''; // Let browser decide fallback
    }

    try {
      this.mediaRecorder = mimeType 
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      
      this.mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0 && this.socket && this.socket.readyState === WebSocket.OPEN) {
          this.socket.send(event.data);
        }
      };

      // Stream 250ms chunks of audio
      this.mediaRecorder.start(250);
    } catch (e: any) {
      this.options.onError(`Failed to start MediaRecorder: ${e.message}`);
    }
  }

  async stop(): Promise<void> {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch (e) {
        console.error('Error stopping MediaRecorder:', e);
      }
    }
    this.mediaRecorder = null;

    if (this.socket) {
      if (this.socket.readyState === WebSocket.OPEN) {
        // Send Deepgram empty json to close stream cleanly
        try {
          this.socket.send(JSON.stringify({ type: 'CloseStream' }));
        } catch (e) {}
      }
      try {
        this.socket.close();
      } catch (e) {}
      this.socket = null;
    }
  }
}
