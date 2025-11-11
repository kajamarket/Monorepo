export enum ConnectionState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR',
  RECONNECTING = 'RECONNECTING',
}

export type AiProvider = 'gemini' | 'hume';

export interface Settings {
    voice: Voice;
    aiProvider: AiProvider;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface TranscriptEntry {
  id: string;
  speaker: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
  metrics?: { joy: number; surprise: number; confidence: number };
  isThinking?: boolean; // For file analysis indicator
  media?: { // For displaying uploaded media in the transcript
    base64Data: string; // raw base64 data string
    mimeType: string;
    name?: string;
  };
  disclaimer?: string;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
}

export interface Conversation {
  id: string;
  title: string;
  timestamp: string;
  transcript: TranscriptEntry[];
}

export const AVAILABLE_VOICES = ['Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir'] as const;
export type Voice = typeof AVAILABLE_VOICES[number];

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  icon?: any; // Changed from React.ReactNode for backend compatibility
}

export interface Track {
  id: string;
  name: string;
  artist?: string;
  albumArtUrl?: string;
  source: 'local' | 'internet-archive' | 'fma';
  url: string; // Direct MP3 or object URL
  sourceUrl?: string; // Link to original page
}

// Defines the shape of the callbacks that handle function calls from the model.
export interface ToolImplementations {
  setAlarm: (args: { isoTime: string; label: string }) => Promise<{ status: string; message: string }>;
  startTimer: (args: { durationInSeconds: number; label: string }) => Promise<{ status: string; message: string }>;
  createNote: (args: { noteContent: string }) => Promise<{ status: string; message: string }>;
  generateCalendarLink: (args: { title: string; startTimeIso: string; endTimeIso?: string; description?: string }) => Promise<{ status: string; calendarUrl: string }>;
  copyToClipboard: (args: { text: string }) => Promise<{ status: string; message: string }>;
  performCalculation: (args: { operand1: number; operand2: number; operator: string }) => Promise<{ status:string; result: number | string }>;
  openUrlInNewTab: (args: { url: string }) => Promise<{ status: string; message: string }>;
  playMusic: () => Promise<{ status: string; message: string }>;
  pauseMusic: () => Promise<{ status: string; message: string }>;
  nextTrack: () => Promise<{ status: string; message: string }>;
  previousTrack: () => Promise<{ status: string; message: string }>;
  toggleShuffle: () => Promise<{ status: string; message: string }>;
  setRepeat: (args: { mode: 'none' | 'one' | 'all' }) => Promise<{ status: string; message: string }>;
}