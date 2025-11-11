import { useState, useRef, useCallback, useEffect } from 'react';
import { ConnectionState, TranscriptEntry } from '../types';
import { decode, decodeAudioData, createBlob } from '../utils/audio';

// Define a few emotions to track for the UI
const EMOTIONS_TO_TRACK = ['Joy', 'Surprise', 'Amusement'];

// Type for messages received from our live proxy
type ProxyEvent = {
    type: 'status';
    status: 'open' | 'close';
} | {
    type: 'message';
    message: any; // Opaque Hume EVI message
} | {
    type: 'error';
    error: string;
};

export const useHumeLive = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const nextStartTimeRef = useRef<number>(0);
  const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());

  const transcriptRef = useRef(transcript);
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const stopAudioPlayback = () => {
    audioSources.current.forEach(source => {
      try { source.stop(); } catch (e) { /* Ignore */ }
    });
    audioSources.current.clear();
    nextStartTimeRef.current = 0;
  };
  
  const cleanup = useCallback(async () => {
    stopAudioPlayback();

    if (scriptProcessorRef.current && sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current.onaudioprocess = null;
    }
    scriptProcessorRef.current = null;
    sourceNodeRef.current = null;
    
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    
    if (inputAudioContextRef.current?.state !== 'closed') await inputAudioContextRef.current.close();
    if (outputAudioContextRef.current?.state !== 'closed') await outputAudioContextRef.current.close();
    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;
    
    abortControllerRef.current = null;
  }, []);

  const stopSession = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    await cleanup();
    setConnectionState(ConnectionState.IDLE);
  }, [cleanup]);

  const startSession = useCallback(async (
    initialTranscript: TranscriptEntry[] = []
  ) => {
    if (connectionState !== ConnectionState.IDLE) {
      console.warn("Session already in progress.");
      return;
    }
    
    setError(null);
    setTranscript(initialTranscript);
    setConnectionState(ConnectionState.CONNECTING);
    
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      const audioRequestStream = new TransformStream();
      const writer = audioRequestStream.writable.getWriter();
      const encoder = new TextEncoder();
      
      const configParam = encodeURIComponent(JSON.stringify({ initialTranscript }));

      fetch(`/api/hume-proxy?config=${configParam}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: audioRequestStream.readable,
          signal,
          //@ts-ignore - duplex is a new fetch option for streaming request bodies
          duplex: 'half',
      }).then(async response => {
          if (!response.ok || !response.body) {
              const errorText = await response.text();
              throw new Error(`Proxy connection failed: ${response.statusText} - ${errorText}`);
          }
          setConnectionState(ConnectionState.CONNECTED);
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while(true) {
              const { done, value } = await reader.read();
              if (done) {
                  setConnectionState(ConnectionState.DISCONNECTED);
                  break;
              }

              buffer += decoder.decode(value, { stream: true });
              // Assuming messages are newline-separated JSON
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                  if (line) {
                      await processHumeMessage(JSON.parse(line));
                  }
              }
          }
      }).catch(err => {
          if (err.name !== 'AbortError') {
            console.error('Hume proxy fetch error:', err);
            setError(err.message || 'Connection to proxy failed.');
            setConnectionState(ConnectionState.ERROR);
            cleanup();
          }
      });
      
      const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
      sourceNodeRef.current = source;
      scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      scriptProcessorRef.current.onaudioprocess = (event) => {
        const inputData = event.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        writer.write(encoder.encode(JSON.stringify(pcmBlob) + '\n'));
      };

      source.connect(scriptProcessorRef.current);
      const gainNode = inputAudioContextRef.current.createGain();
      gainNode.gain.setValueAtTime(0, inputAudioContextRef.current.currentTime);
      scriptProcessorRef.current.connect(gainNode);
      gainNode.connect(inputAudioContextRef.current.destination);

    } catch (err: any) {
      console.error('Failed to start Hume session:', err);
      setError(err.message || 'Failed to get microphone permissions.');
      setConnectionState(ConnectionState.ERROR);
      cleanup();
    }
  }, [cleanup, connectionState]);

  const processHumeMessage = async (message: any) => {
    console.log('Hume message from proxy:', message);
    switch(message.type) {
        case 'user_message': {
            const topEmotions: { [key: string]: number } = {};
            if (message.models.prosody?.scores) {
                const scores = message.models.prosody.scores;
                EMOTIONS_TO_TRACK.forEach(emotion => {
                   if (scores[emotion]) {
                     topEmotions[emotion.toLowerCase()] = Math.round(scores[emotion] * 100);
                   }
                });
            }
            
            setTranscript(prev => [...prev, {
                id: `user-${Date.now()}`,
                speaker: 'user',
                text: message.message.content,
                metrics: {
                    joy: topEmotions.joy || 0,
                    surprise: topEmotions.surprise || 0,
                    confidence: topEmotions.amusement || 0, // Mapping amusement to confidence for UI
                }
            }]);
            break;
        }
        case 'assistant_message': {
            setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last?.speaker === 'model' && last.id === message.id) {
                    return [...prev.slice(0, -1), { ...last, text: message.message.content }];
                }
                return [...prev, {
                    id: message.id || `model-${Date.now()}`,
                    speaker: 'model',
                    text: message.message.content,
                }];
            });
            break;
        }
        case 'audio_output': {
            const audioData = message.data;
            if (audioData && outputAudioContextRef.current) {
                const outputContext = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputContext.currentTime);
                const audioBuffer = await decodeAudioData(decode(audioData), outputContext, 24000, 1);
                const source = outputContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputContext.destination);
                source.onended = () => { audioSources.current.delete(source); };
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                audioSources.current.add(source);
            }
            break;
        }
        case 'error': {
            console.error('Hume session error:', message.error);
            setError(message.error.message || 'An unknown error occurred.');
            setConnectionState(ConnectionState.ERROR);
            stopSession();
            break;
        }
    }
  };

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, [stopSession]);

  return { connectionState, startSession, stopSession, transcript, error, setTranscript };
};