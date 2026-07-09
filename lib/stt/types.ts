export interface STTWord {
  word: string;
  start: number;
  end: number;
  confidence: number;
}

export interface STTTranscriptSegment {
  text: string;
  speaker: string;
  timestamp: string; // MM:SS
  isFinal: boolean;
}

export interface STTOptions {
  apiKey?: string;
  language?: string;
  onTranscriptUpdate: (segment: STTTranscriptSegment) => void;
  onError: (error: string) => void;
}

export interface STTProvider {
  start: (stream: MediaStream) => Promise<void>;
  stop: () => Promise<void>;
}
