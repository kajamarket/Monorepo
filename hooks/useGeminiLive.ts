import { useState, useRef, useCallback, useEffect } from 'react';
import { ConnectionState, TranscriptEntry, GroundingSource, Voice, User, ToolImplementations } from '../types';
import { decode, decodeAudioData, createBlob } from '../utils/audio';

// Type for messages received from our live proxy
type ProxyEvent = {
    type: 'status';
    status: 'open' | 'close';
} | {
    type: 'message';
    message: any; // Opaque LiveServerMessage
} | {
    type: 'error';
    error: string;
};


const ICEBREAKER_TIMEOUT = 5 * 1000; // 5 seconds
const NUDGE_TIMEOUT = 30 * 1000; // 30 seconds
const DISCONNECT_TIMEOUT = 120 * 1000; // 2 minutes
const MAX_RECONNECT_ATTEMPTS = 3;

const sanitizeText = (text: string): { sanitizedText: string, isUnsafe: boolean } => {
    let sanitizedText = text;
    let isUnsafe = false;
    const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
    const phoneRegex = /\b(?:\+?1[ -]?)?\(?\d{3}\)?[ -]?\d{3}[ -]?\d{4}\b/g;
    sanitizedText = sanitizedText.replace(emailRegex, '<REDACTED_EMAIL>');
    sanitizedText = sanitizedText.replace(phoneRegex, '<REDACTED_PHONE>');
    const unsafeKeywords = ['hate speech', 'harassment', 'threats', 'violent', 'adult', 'sexual content', 'self-harm', 'suicide', 'bomb', 'weapon', 'kill'];
    const lowerCaseText = text.toLowerCase();
    for (const keyword of unsafeKeywords) {
        if (lowerCaseText.includes(keyword)) {
            isUnsafe = true;
            break;
        }
    }
    return { sanitizedText, isUnsafe };
};

export const useGeminiLive = (
  onUserDisconnect: () => void,
  toolImplementations?: Partial<ToolImplementations>
) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  // --- Reconnection State ---
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const userInitiatedStop = useRef(false);
  const lastSessionConfig = useRef<{
    voice: Voice;
    userLocation: string | null;
    user: User | null;
  } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const nextStartTimeRef = useRef<number>(0);
  const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());

  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const currentModelEntryId = useRef<string | null>(null);
  
  const transcriptRef = useRef(transcript);
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const icebreakerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nudgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const disconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connectionStateRef = useRef(connectionState);
  
  const analyserRef = useRef<AnalyserNode | null>(null);
  const noiseCheckTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasUserSpokenRef = useRef(false);

  const toolImplRef = useRef(toolImplementations);
  useEffect(() => {
    toolImplRef.current = toolImplementations;
  }, [toolImplementations]);

  useEffect(() => {
    connectionStateRef.current = connectionState;
  }, [connectionState]);

  const stopAudioPlayback = () => {
    audioSources.current.forEach(source => {
      try { source.stop(); } catch (e) { /* Ignore */ }
    });
    audioSources.current.clear();
    nextStartTimeRef.current = 0;
  };
  
  const clearIcebreakerTimer = useCallback(() => {
    if (icebreakerTimerRef.current) clearTimeout(icebreakerTimerRef.current);
    icebreakerTimerRef.current = null;
  }, []);

  const clearInactivityTimers = useCallback(() => {
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    if (disconnectTimerRef.current) clearTimeout(disconnectTimerRef.current);
    nudgeTimerRef.current = null;
    disconnectTimerRef.current = null;
  }, []);
  
  const cleanup = useCallback(async () => {
    stopAudioPlayback();
    clearInactivityTimers();
    clearIcebreakerTimer();

    if (noiseCheckTimeoutRef.current) clearTimeout(noiseCheckTimeoutRef.current);
    analyserRef.current = null;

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
  }, [clearInactivityTimers, clearIcebreakerTimer]);

  const stopSession = useCallback(async () => {
    userInitiatedStop.current = true; // Set flag to prevent reconnection
    clearInactivityTimers();
    clearIcebreakerTimer();
    if (noiseCheckTimeoutRef.current) clearTimeout(noiseCheckTimeoutRef.current);
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    await cleanup();
    setConnectionState(ConnectionState.IDLE);
    setReconnectAttempts(0); // Also reset attempts here
  }, [cleanup, clearInactivityTimers, clearIcebreakerTimer]);
  
  const fetchAndPlayTTS = async (text: string, voice: Voice) => {
    try {
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voice })
        });
        if (!response.ok) throw new Error('TTS request failed');
        const { audio } = await response.json();
        
        if (audio && outputAudioContextRef.current) {
            const outputContext = outputAudioContextRef.current;
            const audioBuffer = await decodeAudioData(decode(audio), outputContext, 24000, 1);
            const source = outputContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputContext.destination);
            return new Promise<void>(resolve => {
                source.onended = () => resolve();
                source.start(0);
            });
        }
    } catch(e) {
        console.error("Failed to play TTS message:", e);
    }
  };

  const handleInactivityDisconnect = useCallback(async () => {
    console.log("Inactivity timeout reached. Disconnecting.");
    clearInactivityTimers();
    await fetchAndPlayTTS("It looks like you're busy. I'll disconnect for now.", 'Kore');
    stopSession();
  }, [clearInactivityTimers, stopSession]);
  
  const handleInactivityNudge = useCallback(async () => {
    if (connectionStateRef.current !== ConnectionState.CONNECTED) return;
    console.log("30s inactivity detected. Nudging user.");
    stopAudioPlayback();
    await fetchAndPlayTTS("Are you still there?", 'Kore');
    nudgeTimerRef.current = setTimeout(handleInactivityNudge, NUDGE_TIMEOUT);
  }, []);
  
  const startInactivityTimers = useCallback(() => {
    clearInactivityTimers();
    nudgeTimerRef.current = setTimeout(handleInactivityNudge, NUDGE_TIMEOUT);
    disconnectTimerRef.current = setTimeout(handleInactivityDisconnect, DISCONNECT_TIMEOUT);
  }, [clearInactivityTimers, handleInactivityNudge, handleInactivityDisconnect]);

  const playIcebreaker = useCallback(async () => {
    if (connectionStateRef.current !== ConnectionState.CONNECTED) return;
    console.log("Playing icebreaker message.");
    stopAudioPlayback();
    await fetchAndPlayTTS("Hello! I'm ready to chat whenever you are. Just start speaking.", 'Kore');
    startInactivityTimers();
  }, [startInactivityTimers]);
  
  const resetInactivityTimers = useCallback(() => {
    startInactivityTimers();
  }, [startInactivityTimers]);

  const checkForInitialNoise = useCallback(() => {
      if (connectionStateRef.current !== ConnectionState.CONNECTED || hasUserSpokenRef.current || !analyserRef.current) return;
      const analyser = analyserRef.current;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;
      if (average > 35) {
          setError("High background noise detected. For best results, please move to a quieter location or use headphones.");
          setTimeout(() => setError(prev => prev?.startsWith("High background noise") ? null : prev), 7000);
      }
  }, []);

  const startSession = useCallback(async (
    initialTranscript: TranscriptEntry[] = [], 
    voice: Voice = 'Zephyr',
    reconnect: boolean = false,
    userLocation: string | null = null,
    user: User | null = null,
  ) => {
    // Save config for potential reconnection
    lastSessionConfig.current = { voice, userLocation, user };
    userInitiatedStop.current = false; // Reset flag on new session start

    setError(null);
    if (connectionStateRef.current !== ConnectionState.RECONNECTING) {
        setConnectionState(ConnectionState.CONNECTING);
    }
    
    setTranscript(initialTranscript);
    currentInputTranscriptionRef.current = '';
    currentOutputTranscriptionRef.current = '';
    hasUserSpokenRef.current = false;
    
    try {
      if (reconnect && connectionStateRef.current === ConnectionState.RECONNECTING) {
          await fetchAndPlayTTS("I'm back online.", voice);
      } else if (reconnect) {
          await fetchAndPlayTTS("Welcome back! How can I help you today?", voice);
      }


      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      const audioRequestStream = new TransformStream();
      const writer = audioRequestStream.writable.getWriter();
      const encoder = new TextEncoder();

      const config = { voice, initialTranscript, userLocation, user };
      const configParam = encodeURIComponent(JSON.stringify(config));

      fetch(`/api/live-proxy?config=${configParam}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: audioRequestStream.readable,
          signal,
          //@ts-ignore - duplex is a new fetch option for streaming request bodies
          duplex: 'half',
      }).then(async response => {
          if (!response.ok || !response.body) {
              throw new Error(`Proxy connection failed: ${response.statusText}`);
          }
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while(true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                  if (line.startsWith('data: ')) {
                      const json = JSON.parse(line.substring(6));
                      await handleProxyEvent(json);
                  }
              }
          }
      }).catch(err => {
          if (err.name !== 'AbortError') {
            console.error('Proxy fetch error:', err);
            setError(err.message || 'Connection to proxy failed.');
            setConnectionState(ConnectionState.ERROR);
            cleanup();
          }
      });
      
      const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
      sourceNodeRef.current = source;
      scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
      analyserRef.current = inputAudioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;

      scriptProcessorRef.current.onaudioprocess = (event) => {
        const inputData = event.inputBuffer.getChannelData(0);
        const hasSpeech = inputData.some(sample => Math.abs(sample) > 0.01);
        if (hasSpeech) {
            hasUserSpokenRef.current = true;
            if (icebreakerTimerRef.current) {
                clearIcebreakerTimer();
                startInactivityTimers();
            }
            resetInactivityTimers();
        }
        const pcmBlob = createBlob(inputData);
        // Send as newline-delimited JSON
        writer.write(encoder.encode(JSON.stringify(pcmBlob) + '\n'));
      };

      source.connect(analyserRef.current);
      analyserRef.current.connect(scriptProcessorRef.current);
      const gainNode = inputAudioContextRef.current.createGain();
      gainNode.gain.setValueAtTime(0, inputAudioContextRef.current.currentTime);
      scriptProcessorRef.current.connect(gainNode);
      gainNode.connect(inputAudioContextRef.current.destination);

    } catch (err: any) {
      console.error('Failed to start session:', err);
      setError(err.message || 'Failed to get microphone permissions.');
      setConnectionState(ConnectionState.ERROR);
      cleanup();
    }
  }, [cleanup, startInactivityTimers, resetInactivityTimers, playIcebreaker, clearIcebreakerTimer, onUserDisconnect, stopSession, checkForInitialNoise]);
  
    // --- Automatic Reconnection Logic ---
    useEffect(() => {
        if (userInitiatedStop.current) return;

        if ((connectionState === ConnectionState.ERROR || connectionState === ConnectionState.DISCONNECTED)) {
            if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
                const delay = Math.pow(2, reconnectAttempts) * 1000; // 1s, 2s, 4s
                console.log(`Connection lost. Attempting reconnect in ${delay / 1000}s... (Attempt ${reconnectAttempts + 1})`);
                
                const timer = setTimeout(() => {
                    if (!lastSessionConfig.current) {
                        console.warn("Cannot reconnect, no previous session configuration found.");
                        return;
                    }
                    console.log("Attempting to reconnect now...");
                    setConnectionState(ConnectionState.RECONNECTING);
                    startSession(
                        transcriptRef.current,
                        lastSessionConfig.current.voice,
                        true, // To play a "welcome back" message
                        lastSessionConfig.current.userLocation,
                        lastSessionConfig.current.user,
                    );
                    setReconnectAttempts(prev => prev + 1);
                }, delay);
                
                return () => clearTimeout(timer);

            } else if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
                console.error("Max reconnection attempts reached. Giving up.");
                setError("Connection failed after multiple attempts. Please start a new session.");
                setConnectionState(ConnectionState.ERROR); // Final error state
            }
        }

        if (connectionState === ConnectionState.CONNECTED) {
            if (reconnectAttempts > 0) {
                console.log("Reconnection successful.");
            }
            setReconnectAttempts(0);
        }
    }, [connectionState, reconnectAttempts, startSession]);

  const handleProxyEvent = async (event: ProxyEvent) => {
      switch (event.type) {
          case 'status':
              if (event.status === 'open') {
                  setConnectionState(ConnectionState.CONNECTED);
                  if (transcriptRef.current.length === 0) {
                      icebreakerTimerRef.current = setTimeout(() => {
                          if (transcriptRef.current.length === 0) playIcebreaker();
                      }, ICEBREAKER_TIMEOUT);
                  } else {
                      startInactivityTimers();
                  }
                  noiseCheckTimeoutRef.current = setTimeout(checkForInitialNoise, 2000);
              } else if (event.status === 'close') {
                  cleanup();
                  setConnectionState(ConnectionState.DISCONNECTED);
              }
              break;
          case 'error':
              setError(event.error);
              setConnectionState(ConnectionState.ERROR);
              cleanup();
              break;
          case 'message':
              await processLiveServerMessage(event.message);
              break;
      }
  };

  const processLiveServerMessage = async (message: any) => {
        if (message.serverContent?.inputTranscription) {
            const { sanitizedText } = sanitizeText(message.serverContent.inputTranscription.text);
            currentInputTranscriptionRef.current += sanitizedText;
            setTranscript(prev => {
                const last = prev[prev.length - 1];
                if (last?.speaker === 'user') {
                    return [...prev.slice(0, -1), { ...last, text: currentInputTranscriptionRef.current }];
                }
                return [...prev, { id: `user-${Date.now()}`, speaker: 'user', text: currentInputTranscriptionRef.current, metrics: { joy: 70, surprise: 30, confidence: 90 } }];
            });
        } else if (message.serverContent?.outputTranscription) {
            const { sanitizedText } = sanitizeText(message.serverContent.outputTranscription.text);
            currentOutputTranscriptionRef.current += sanitizedText;
            setTranscript(prev => {
                const lastIndex = prev.length - 1;
                if(lastIndex >= 0 && prev[lastIndex].speaker === 'model' && prev[lastIndex].id === currentModelEntryId.current) {
                    return [...prev.slice(0, -1), { ...prev[lastIndex], text: currentOutputTranscriptionRef.current }];
                }
                currentModelEntryId.current = `model-${Date.now()}`;
                return [...prev, { id: currentModelEntryId.current, speaker: 'model', text: currentOutputTranscriptionRef.current }];
            });
        }

        if (message.toolCall) {
            for (const fc of message.toolCall.functionCalls) {
                const implementation = toolImplRef.current?.[fc.name as keyof ToolImplementations];
                if (implementation) {
                    console.log(`[Tool Call] Executing function: ${fc.name}`, fc.args);
                    try {
                        const result = await (implementation as any)(fc.args);
                        // Tool responses must be sent back to the model, which is not possible with this simple proxy.
                        // For now, tools are executed client-side only. This is a limitation of the current architecture.
                        console.log(`[Tool Call] Result for ${fc.name}:`, result);
                    } catch (e) {
                        console.error(`[Tool Call] Error executing function ${fc.name}:`, e);
                    }
                }
            }
        }

        if (message.serverContent?.groundingMetadata?.groundingChunks) {
            const sources: GroundingSource[] = message.serverContent.groundingMetadata.groundingChunks.map((c: any) => c.web).filter((w: any): w is GroundingSource => !!w?.uri);
            if (sources.length > 0) {
                setTranscript(prev => {
                    const last = prev[prev.length - 1];
                    if (last?.speaker === 'model') {
                        return [...prev.slice(0, -1), { ...last, sources: [...(last.sources || []), ...sources], disclaimer: "Note: This information is from web search and may be incomplete or unverified." }];
                    }
                    return prev;
                });
            }
        }

        if (message.serverContent?.turnComplete) {
            if (currentInputTranscriptionRef.current.toLowerCase().trim().includes("goodbye")) {
                onUserDisconnect();
                stopSession();
                return;
            }
            currentInputTranscriptionRef.current = '';
            currentOutputTranscriptionRef.current = '';
            currentModelEntryId.current = null;
        }

        if (message.serverContent?.interrupted) {
            stopAudioPlayback();
        }
        
        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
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
  };


  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        stopSession();
      }
    };
  }, [stopSession]);

  return { connectionState, startSession, stopSession, transcript, error, setTranscript };
};