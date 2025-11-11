import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useGeminiLive } from './hooks/useGeminiLive';
import { useHumeLive } from './hooks/useHumeLive';
import { ConnectionState, TranscriptEntry, User, Conversation, Settings, Toast, ToolImplementations, Track } from './types';
import { 
  MicrophoneIcon, StopIcon, LoadingIcon, ErrorIcon, UserIcon, SparklesIcon,
  MenuIcon, PaperclipIcon, CopyIcon, ThumbsUpIcon,
  ThumbsDownIcon, LinkIcon, SettingsIcon, DownloadIcon, ChevronDownIcon, CloseIcon, InformationCircleIcon, MapPinIcon,
  DocumentIcon, MusicalNoteIcon, ClockIcon, CalendarDaysIcon, ClipboardDocumentIcon, DocumentNotesIcon
} from './components/Icons';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import { useTheme } from './hooks/useTheme';
import SettingsModal from './components/SettingsModal';
import { downloadTextFile, blobToBase64 } from './utils/media';
import ToastContainer from './components/Toast';
import NotesModal from './components/NotesModal';
import MusicPlayer from './components/MusicPlayer';
import AboutModal from './components/AboutModal';
import { defaultPlaylist } from './utils/defaultPlaylist';

// --- Constants ---
// NOTE: 20MB is the target, but browser-based `inlineData` is limited to ~4MB base64, making ~3MB the practical limit for a raw file.
// A backend with the File API is needed for larger files.
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a',
  'video/mp4', 'video/webm', 'video/quicktime',
  'application/pdf',
  'text/plain',
  'text/csv',
  'text/markdown',
];
// Fallback for unreliable browser MIME types
const ALLOWED_EXTENSIONS = ['.txt', '.csv', '.md'];


const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [isMusicPlayerOpen, setIsMusicPlayerOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({ voice: 'Zephyr', aiProvider: 'gemini' });
  const [theme, toggleTheme] = useTheme();
  
  const [uploadedFile, setUploadedFile] = useState<{ file: File; dataUrl: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reconnectMessageNeeded, setReconnectMessageNeeded] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  
  const [locationString, setLocationString] = useState<string | null>(null);
  const [locationPermission, setLocationPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  
  const [toasts, setToasts] = useState<Toast[]>([]);

  // --- Music Player State ---
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [isShuffle, setIsShuffle] = useState(false);
  // Store the shuffled order of indices
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  // Keep track of our position within the shuffled order
  const [currentShuffledPosition, setCurrentShuffledPosition] = useState<number>(0);


  const addToast = useCallback((message: string, type: Toast['type'], icon?: React.ReactNode) => {
    const newToast: Toast = {
        id: Date.now(),
        message,
        type,
        icon,
    };
    setToasts(prev => [...prev, newToast]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);
  
  // Load default playlist on initial app load if playlist is empty
  useEffect(() => {
    if (playlist.length === 0) {
        setPlaylist(defaultPlaylist);
        setCurrentTrackIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectTrack = useCallback((index: number) => {
    if (isShuffle) {
        // Find the position of this track in the shuffled list
        const pos = shuffledIndices.indexOf(index);
        if (pos > -1) {
            setCurrentShuffledPosition(pos);
        }
    }
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  }, [isShuffle, shuffledIndices]);

  // --- Music Player Handlers ---
  const handleToggleShuffle = useCallback(() => {
    setIsShuffle(prev => !prev);
  }, []);

  // Cycle through repeat modes: none -> all -> one -> none
  const handleSetRepeatMode = useCallback((mode?: 'none' | 'one' | 'all') => {
      if (mode) {
          setRepeatMode(mode);
          addToast(`Repeat mode set to ${mode}.`, 'info');
      } else {
          setRepeatMode(prev => {
              if (prev === 'none') {
                  addToast('Repeat all enabled.', 'info');
                  return 'all';
              }
              if (prev === 'all') {
                  addToast('Repeat one enabled.', 'info');
                  return 'one';
              }
              addToast('Repeat disabled.', 'info');
              return 'none';
          });
      }
  }, [addToast]);

  // When shuffle is turned on/off or playlist changes, update the shuffled order
  useEffect(() => {
      if (isShuffle && playlist.length > 0) {
          const indices = Array.from(playlist.keys());
          // Simple shuffle algorithm
          for (let i = indices.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [indices[i], indices[j]] = [indices[j], indices[i]];
          }
          setShuffledIndices(indices);
          // Find current track's new position in the shuffle
          const currentPos = indices.indexOf(currentTrackIndex ?? 0);
          setCurrentShuffledPosition(currentPos > -1 ? currentPos : 0);
      } else {
          setShuffledIndices([]); // Clear when shuffle is off
      }
  }, [isShuffle, playlist, currentTrackIndex]); // depends on length and current track

  const handleNextTrack = useCallback(() => {
      if (playlist.length === 0) return;
      if (playlist.length === 1 && repeatMode !== 'all') {
        setIsPlaying(true); // Re-play the single song if clicked next
        return;
      }

      if (isShuffle && shuffledIndices.length > 0) {
          const nextPos = (currentShuffledPosition + 1) % playlist.length;
          setCurrentShuffledPosition(nextPos);
          setCurrentTrackIndex(shuffledIndices[nextPos]);
      } else {
          setCurrentTrackIndex(prev => (prev === null ? 0 : (prev + 1) % playlist.length));
      }
      setIsPlaying(true);
  }, [playlist.length, isShuffle, currentShuffledPosition, shuffledIndices, repeatMode]);

  const handlePrevTrack = useCallback(() => {
      if (playlist.length === 0) return;
      if (playlist.length === 1) {
        setIsPlaying(true);
        return;
      }

      if (isShuffle && shuffledIndices.length > 0) {
          const prevPos = (currentShuffledPosition - 1 + playlist.length) % playlist.length;
          setCurrentShuffledPosition(prevPos);
          setCurrentTrackIndex(shuffledIndices[prevPos]);
      } else {
          setCurrentTrackIndex(prev => (prev === null ? 0 : (prev - 1 + playlist.length) % playlist.length));
      }
      setIsPlaying(true);
  }, [playlist.length, isShuffle, currentShuffledPosition, shuffledIndices]);

  const handleTrackEnd = useCallback(() => {
      // This is called by the <audio> onEnded event.
      // It doesn't fire if `loop` is true (which happens when repeatMode === 'one').
      const isLastSongInPlaylist = isShuffle
          ? currentShuffledPosition >= playlist.length - 1
          : currentTrackIndex === playlist.length - 1;

      if (repeatMode === 'all' || !isLastSongInPlaylist) {
          handleNextTrack();
      } else { // repeatMode is 'none' and it's the last song
          setIsPlaying(false);
          // Stay on the last song, ready to be played again.
      }
  }, [repeatMode, isShuffle, currentShuffledPosition, currentTrackIndex, playlist.length, handleNextTrack]);

  const handleFilesAdded = useCallback((files: File[]) => {
    const newTracks: Track[] = files.map(file => ({
        id: `local-${file.name}-${file.lastModified}-${Math.random()}`,
        name: file.name,
        source: 'local',
        url: URL.createObjectURL(file),
        artist: 'Local File'
    }));

    setPlaylist(prev => [...prev, ...newTracks]);
    if (currentTrackIndex === null && files.length > 0) {
      setCurrentTrackIndex(0);
    }
    addToast(`${files.length} song(s) added to the playlist.`, 'success');
  }, [currentTrackIndex, addToast]);
  
  const handleAddTracks = useCallback((tracks: Track[], playFirst: boolean = false) => {
    setPlaylist(prevPlaylist => {
        const existingIds = new Set(prevPlaylist.map(p => p.id));
        const newTracks = tracks.filter(t => !existingIds.has(t.id));

        if (playFirst) {
            if (newTracks.length > 0) {
                const updatedPlaylist = [...prevPlaylist, ...newTracks];
                const newTrackIndex = prevPlaylist.length;
                // Defer state updates that depend on the new playlist
                setTimeout(() => handleSelectTrack(newTrackIndex), 0);
                addToast(`Now playing: ${newTracks[0].name}`, 'info');
                return updatedPlaylist;
            } else {
                const existingIndex = prevPlaylist.findIndex(p => p.id === tracks[0].id);
                if (existingIndex !== -1) {
                    setTimeout(() => handleSelectTrack(existingIndex), 0);
                }
                return prevPlaylist;
            }
        } else {
            if (newTracks.length > 0) {
                addToast(`${newTracks.length} song(s) added to playlist.`, 'success');
                if (currentTrackIndex === null) {
                    setCurrentTrackIndex(0);
                }
                return [...prevPlaylist, ...newTracks];
            } else {
                addToast('All selected tracks are already in the playlist.', 'info');
                return prevPlaylist;
            }
        }
    });
  }, [addToast, currentTrackIndex, handleSelectTrack]);

  const handleRemoveTrack = useCallback((indexToRemove: number) => {
    const currentTrackId = currentTrackIndex !== null ? playlist[currentTrackIndex]?.id : null;
    
    setPlaylist(prevPlaylist => {
      const newPlaylist = prevPlaylist.filter((_, index) => index !== indexToRemove);
      
      if (!currentTrackId) {
        return newPlaylist;
      }

      const newCurrentIndex = newPlaylist.findIndex(t => t.id === currentTrackId);
      
      if (newCurrentIndex !== -1) {
        // Currently playing track is still in the list, just update its index
        setCurrentTrackIndex(newCurrentIndex);
      } else {
        // The track that was playing got removed
        if (newPlaylist.length === 0) {
          setCurrentTrackIndex(null);
          setIsPlaying(false);
        } else {
          // If removed track was before the current one, the index has now shifted
          if (indexToRemove < currentTrackIndex!) {
              // The index will have already shifted down by one, so no change needed to the state var
          } else if (currentTrackIndex! >= newPlaylist.length) {
            // The removed track was the last one, wrap around
            setCurrentTrackIndex(0);
          }
        }
      }
      return newPlaylist;
    });
  }, [playlist, currentTrackIndex]);

  const handleReorderPlaylist = useCallback((reorderedPlaylist: Track[]) => {
    const currentTrackId = currentTrackIndex !== null ? playlist[currentTrackIndex]?.id : null;
    
    if (currentTrackId) {
        const newIndex = reorderedPlaylist.findIndex(t => t.id === currentTrackId);
        if (newIndex !== -1) {
            setCurrentTrackIndex(newIndex);
        }
    }
    setPlaylist(reorderedPlaylist);
  }, [playlist, currentTrackIndex]);


  const handlePlayPause = useCallback(() => {
    if (currentTrackIndex !== null) {
      setIsPlaying(prev => !prev);
    }
  }, [currentTrackIndex]);


  // --- Tool Implementations ---

  const handleSetAlarm = useCallback(async (args: { isoTime: string; label: string }): Promise<{ status: string; message: string }> => {
    const { isoTime, label } = args;
    const alarmTime = new Date(isoTime);
    const now = new Date();

    if (isNaN(alarmTime.getTime()) || alarmTime <= now) {
        const message = "The requested alarm time is in the past or invalid.";
        console.error(message, { isoTime });
        addToast(message, 'error');
        return { status: 'error', message };
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
          const message = "I can't set an alarm without permission to show notifications.";
          addToast(message, 'error');
          return { status: 'error', message };
      }

      const delay = alarmTime.getTime() - now.getTime();
      setTimeout(() => {
          try {
              new Notification('EVIE Alarm', {
                  body: label,
                  icon: '/favicon.ico' 
              });
          } catch (e) {
              console.error("Failed to show notification:", e);
          }
      }, delay);
      
      const friendlyTime = alarmTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const message = `Alarm set for "${label}" at ${friendlyTime}.`;
      addToast(message, 'success');

      return { status: 'success', message: 'Alarm has been successfully set.' };
    } catch(e) {
      console.error('Error requesting notification permission:', e);
      const message = "There was an error setting up notifications.";
      addToast(message, 'error');
      return { status: 'error', message };
    }
  }, [addToast]);
  
  const handleStartTimer = useCallback(async (args: { durationInSeconds: number; label: string }): Promise<{ status: string; message: string }> => {
    const { durationInSeconds, label } = args;

    if (durationInSeconds <= 0) {
        const message = "Timer duration must be positive.";
        addToast(message, 'error');
        return { status: 'error', message };
    }

    try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            const message = "I can't start a timer without permission to show notifications.";
            addToast(message, 'error');
            return { status: 'error', message };
        }

        setTimeout(() => {
            new Notification('EVIE Timer Finished', {
                body: label || 'Your timer is up!',
                icon: '/favicon.ico',
            });
        }, durationInSeconds * 1000);

        const message = `Timer started for ${label ? `"${label}"` : `${durationInSeconds} seconds`}.`;
        addToast(message, 'success', <ClockIcon className="w-6 h-6 text-green-500" />);
        return { status: 'success', message: 'Timer successfully started.' };

    } catch (e) {
        console.error('Error requesting notification permission for timer:', e);
        const message = "There was an error setting up notifications for the timer.";
        addToast(message, 'error');
        return { status: 'error', message };
    }
  }, [addToast]);

  const handleCreateNote = useCallback(async (args: { noteContent: string }): Promise<{ status: string; message: string }> => {
    if (!user) return { status: 'error', message: 'User not logged in.' };
    if (!currentConversationId) {
        return { status: 'error', message: "A conversation must be active to save a note. Please start speaking first." };
    }
    
    try {
        const key = `evi_notes_${user.id}_${currentConversationId}`;
        const existingNotes: string[] = JSON.parse(localStorage.getItem(key) || '[]'
);
        existingNotes.push(args.noteContent);
        localStorage.setItem(key, JSON.stringify(existingNotes));
        
        const message = "Note saved successfully.";
        addToast(message, 'success', <DocumentIcon className="w-6 h-6 text-green-500" />);
        return { status: 'success', message };
    } catch (e) {
        console.error('Failed to save note to localStorage:', e);
        const message = "I couldn't save your note.";
        addToast(message, 'error');
        return { status: 'error', message };
    }
  }, [addToast, user, currentConversationId]);

  const handleGenerateCalendarLink = useCallback(async (args: { title: string; startTimeIso: string; endTimeIso?: string; description?: string }): Promise<{ status: string; calendarUrl: string }> => {
      const formatIsoForGoogleCalendar = (isoString: string) => {
          return new Date(isoString).toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';
      };

      const { title, startTimeIso, endTimeIso, description } = args;
      const startDate = formatIsoForGoogleCalendar(startTimeIso);
      // If no end time, default to 1 hour after start time.
      const finalEndTimeIso = endTimeIso || new Date(new Date(startTimeIso).getTime() + 60 * 60 * 1000).toISOString();
      const endDate = formatIsoForGoogleCalendar(finalEndTimeIso);

      const params = new URLSearchParams({
          action: 'TEMPLATE',
          text: title,
          dates: `${startDate}/${endDate}`,
          details: description || '',
      });

      const url = `https://www.google.com/calendar/render?${params.toString()}`;
      
      addToast('Calendar event link generated.', 'success', <CalendarDaysIcon className="w-6 h-6 text-green-500" />);
      return { status: 'success', calendarUrl: url };
  }, [addToast]);

  const handleCopyToClipboard = useCallback(async (args: { text: string }): Promise<{ status: string; message: string }> => {
      try {
          await navigator.clipboard.writeText(args.text);
          const message = "Content copied to clipboard.";
          addToast(message, 'success', <ClipboardDocumentIcon className="w-6 h-6 text-green-500" />);
          return { status: 'success', message };
      } catch (e) {
          console.error('Failed to copy to clipboard:', e);
          const message = "I couldn't copy the text to your clipboard.";
          addToast(message, 'error');
          return { status: 'error', message };
      }
  }, [addToast]);

  const handlePerformCalculation = useCallback(async (args: { operand1: number; operand2: number; operator: string }): Promise<{ status: string; result: number | string }> => {
      const { operand1, operand2, operator } = args;
      let result: number | string;
      switch (operator) {
          case '+': result = operand1 + operand2; break;
          case '-': result = operand1 - operand2; break;
          case '*': result = operand1 * operand2; break;
          case '/':
              if (operand2 === 0) {
                  result = "Error: Division by zero.";
                  addToast(result, 'error');
                  return { status: 'error', result };
              }
              result = operand1 / operand2;
              break;
          default:
              result = `Error: Invalid operator "${operator}".`;
              addToast(result, 'error');
              return { status: 'error', result };
      }
      addToast(`Calculation complete: ${operand1} ${operator} ${operand2} = ${result}`, 'info');
      return { status: 'success', result };
  }, [addToast]);

  const handleOpenUrlInNewTab = useCallback(async (args: { url: string }): Promise<{ status: string; message: string }> => {
      try {
          window.open(args.url, '_blank', 'noopener,noreferrer');
          const message = `Opening ${args.url}...`;
          addToast(message, 'info', <LinkIcon className="w-6 h-6 text-blue-500" />);
          return { status: 'success', message: 'URL opened in new tab.' };
      } catch (e) {
          console.error("Failed to open URL:", e);
          const message = "Sorry, I couldn't open that link.";
          addToast(message, 'error');
          return { status: 'error', message };
      }
  }, [addToast]);

  const handlePlayMusic = useCallback(async (): Promise<{ status: string; message: string }> => {
    if (playlist.length === 0) {
      return { status: 'error', message: "No music is loaded in the player. The user needs to add songs first." };
    }
    if (currentTrackIndex === null) {
      setCurrentTrackIndex(0);
    }
    setIsPlaying(true);
    const message = "Music is now playing.";
    addToast(message, 'info', <MusicalNoteIcon className="w-6 h-6 text-blue-500" />);
    return { status: 'success', message };
  }, [playlist, currentTrackIndex, addToast]);

  const handlePauseMusic = useCallback(async (): Promise<{ status: string; message: string }> => {
    setIsPlaying(false);
    const message = "Music paused.";
    addToast(message, 'info');
    return { status: 'success', message };
  }, [addToast]);

  const handleNextMusicTrack = useCallback(async (): Promise<{ status: string; message: string }> => {
    if (playlist.length > 0) {
        handleNextTrack();
        return { status: 'success', message: 'Playing next track.' };
    }
    return { status: 'error', message: 'The playlist is empty.' };
  }, [playlist.length, handleNextTrack]);

  const handlePreviousMusicTrack = useCallback(async (): Promise<{ status: string; message: string }> => {
    if (playlist.length > 0) {
        handlePrevTrack();
        return { status: 'success', message: 'Playing previous track.' };
    }
    return { status: 'error', message: 'The playlist is empty.' };
  }, [playlist.length, handlePrevTrack]);

  const handleToggleShuffleMusic = useCallback(async (): Promise<{ status: string; message: string }> => {
      handleToggleShuffle();
      const message = `Shuffle is now ${!isShuffle ? 'on' : 'off'}.`;
      addToast(message, 'info');
      return { status: 'success', message };
  }, [isShuffle, handleToggleShuffle, addToast]);

  const handleSetRepeatMusicMode = useCallback(async (args: { mode: 'none' | 'one' | 'all' }): Promise<{ status: string; message: string }> => {
      handleSetRepeatMode(args.mode);
      return { status: 'success', message: `Repeat mode set to ${args.mode}.` };
  }, [handleSetRepeatMode]);


  const toolImplementations: ToolImplementations = useMemo(() => ({
    setAlarm: handleSetAlarm,
    startTimer: handleStartTimer,
    createNote: handleCreateNote,
    generateCalendarLink: handleGenerateCalendarLink,
    copyToClipboard: handleCopyToClipboard,
    performCalculation: handlePerformCalculation,
    openUrlInNewTab: handleOpenUrlInNewTab,
    playMusic: handlePlayMusic,
    pauseMusic: handlePauseMusic,
    nextTrack: handleNextMusicTrack,
    previousTrack: handlePreviousMusicTrack,
    toggleShuffle: handleToggleShuffleMusic,
    setRepeat: handleSetRepeatMusicMode,
  }), [handleSetAlarm, handleStartTimer, handleCreateNote, handleGenerateCalendarLink, handleCopyToClipboard, handlePerformCalculation, handleOpenUrlInNewTab, handlePlayMusic, handlePauseMusic, handleNextMusicTrack, handlePreviousMusicTrack, handleToggleShuffleMusic, handleSetRepeatMusicMode]);

  // --- AI Provider Hooks ---
  const geminiSession = useGeminiLive(
      () => setReconnectMessageNeeded(true),
      toolImplementations
  );
  
  const humeSession = useHumeLive();

  const { connectionState, transcript: liveTranscript, error, setTranscript: setLiveTranscript } = 
    settings.aiProvider === 'hume' ? humeSession : geminiSession;

  const stopSession = useCallback(() => {
    if (settings.aiProvider === 'hume') {
        humeSession.stopSession();
    } else {
        geminiSession.stopSession();
    }
  }, [settings.aiProvider, geminiSession, humeSession]);

  // Check for logged-in user on initial mount
  useEffect(() => {
    const storedUser = localStorage.getItem('evi_currentUser');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      handleLogin(parsedUser);
    }
  }, []);
  
  // Load location permission when user logs in
  useEffect(() => {
    if (user) {
      const perm = localStorage.getItem(`evi_location_permission_${user.id}`);
      if (perm === 'granted' || perm === 'denied') {
        setLocationPermission(perm as 'granted' | 'denied');
      } else {
        setLocationPermission('prompt');
      }
    }
  }, [user]);

  const fetchLocation = useCallback(() => {
    if (!user) return;
    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
            if (!response.ok) throw new Error('Failed to fetch location details');
            const data = await response.json();
            const { city, state, country } = data.address;
            const locationStr = [city, state, country].filter(Boolean).join(', ');
            setLocationString(locationStr);
        } catch (error) {
            console.error("Reverse geocoding failed:", error);
            setLocationString(null); 
        }
    }, (error) => {
        console.error("Geolocation error:", error);
        setLocationPermission('denied');
        localStorage.setItem(`evi_location_permission_${user.id}`, 'denied');
    });
  }, [user]);

  // Fetch location if permission was previously granted
  useEffect(() => {
      if (locationPermission === 'granted' && !locationString) {
          fetchLocation();
      }
  }, [locationPermission, locationString, fetchLocation]);

  const handleAllowLocation = useCallback(() => {
    if (!user) return;
    setLocationPermission('granted');
    localStorage.setItem(`evi_location_permission_${user.id}`, 'granted');
    fetchLocation();
  }, [user, fetchLocation]);

  const handleDenyLocation = useCallback(() => {
    if (!user) return;
    setLocationPermission('denied');
    localStorage.setItem(`evi_location_permission_${user.id}`, 'denied');
  }, [user]);


  // Load conversations and settings from localStorage when user logs in
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    const storedConversations = localStorage.getItem(`evi_conversations_${loggedInUser.id}`);
    if (storedConversations) {
      setConversations(JSON.parse(storedConversations));
    } else {
      setConversations([]);
    }
    const storedSettings = localStorage.getItem(`evi_settings_${loggedInUser.id}`);
    if (storedSettings) {
      const parsed = JSON.parse(storedSettings);
      setSettings({
        voice: parsed.voice || 'Zephyr',
        aiProvider: parsed.aiProvider || 'gemini',
      });
    } else {
      setSettings({ voice: 'Zephyr', aiProvider: 'gemini' });
    }
    setCurrentConversationId(null); // Start with a new conversation view
  };

  const handleLogout = () => {
    stopSession();
    localStorage.removeItem('evi_currentUser');
    setUser(null);
    setConversations([]);
    setCurrentConversationId(null);
    setSettings({ voice: 'Zephyr', aiProvider: 'gemini' });
  };
  
  const handleUpdateUser = (updatedUser: User) => {
    if (!user) return;
    setUser(updatedUser);
    localStorage.setItem('evi_currentUser', JSON.stringify(updatedUser));
    const allUsers: User[] = JSON.parse(localStorage.getItem('evi_users') || '[]'
    );
    const updatedUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
    localStorage.setItem('evi_users', JSON.stringify(updatedUsers));
  };
  
  // Save conversations to localStorage whenever they change
  useEffect(() => {
    if (user) {
      localStorage.setItem(`evi_conversations_${user.id}`, JSON.stringify(conversations));
    }
  }, [conversations, user]);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (user) {
      localStorage.setItem(`evi_settings_${user.id}`, JSON.stringify(settings));
    }
  }, [settings, user]);

  // Sync live transcript with the persistent conversations state
  useEffect(() => {
    if (connectionState !== ConnectionState.CONNECTED && connectionState !== ConnectionState.CONNECTING && connectionState !== ConnectionState.RECONNECTING) return;
    if (liveTranscript.length === 0) return;

    if (!currentConversationId) {
      // This is the start of a brand new conversation
      const newId = `conv-${Date.now()}`;
      const firstUserPrompt = liveTranscript.find(e => e.speaker === 'user')?.text || 'New Conversation';
      const newConv: Conversation = {
        id: newId,
        title: firstUserPrompt.substring(0, 40) + (firstUserPrompt.length > 40 ? '...' : ''),
        timestamp: new Date().toISOString(),
        transcript: liveTranscript,
      };
      setCurrentConversationId(newId);
      setConversations(prev => [newConv, ...prev]);
    } else {
      // Update the current, ongoing conversation
      setConversations(prev => prev.map(c =>
        c.id === currentConversationId ? { ...c, transcript: liveTranscript } : c
      ));
    }
  }, [liveTranscript, connectionState, currentConversationId]);


  const handleNewConversation = useCallback(() => {
    if (connectionState !== ConnectionState.IDLE) {
       stopSession();
    }
    setCurrentConversationId(null);
    setSidebarOpen(false);
    setUploadedFile(null);
    setFileError(null);
  }, [connectionState, stopSession]);

  const handleSelectConversation = useCallback((id: string) => {
     if (connectionState !== ConnectionState.IDLE) {
       stopSession();
    }
    setCurrentConversationId(id);
    setSidebarOpen(false);
    setUploadedFile(null);
    setFileError(null);
  }, [connectionState, stopSession]);

  const handleClearConversations = useCallback(() => {
    if (window.confirm('Are you sure you want to delete all conversations? This action cannot be undone.')) {
      setConversations([]);
      // Also clear any associated notes from local storage
      if (user) {
        Object.keys(localStorage)
          .filter(key => key.startsWith(`evi_notes_${user.id}`))
          .forEach(key => localStorage.removeItem(key));
      }
      handleNewConversation();
    }
  }, [user, handleNewConversation]);

  // Determine which conversation is active
  const activeConversation = useMemo(() => 
    conversations.find(c => c.id === currentConversationId),
    [conversations, currentConversationId]
  );

  const currentConversationNotes = useMemo(() => {
    if (!user || !activeConversation) return [];
    try {
        const key = `evi_notes_${user.id}_${activeConversation.id}`;
        const notesJson = localStorage.getItem(key);
        return notesJson ? JSON.parse(notesJson) : [];
    } catch (e) {
        console.error("Failed to parse notes from localStorage:", e);
        return [];
    }
  }, [user, activeConversation]);


  const handleStartSession = () => {
    const initialTranscript = activeConversation?.transcript || [];
    if (settings.aiProvider === 'hume') {
        humeSession.startSession(initialTranscript);
    } else {
        const isReconnect = reconnectMessageNeeded;
        if (isReconnect) {
            setReconnectMessageNeeded(false);
        }
        geminiSession.startSession(initialTranscript, settings.voice, isReconnect, locationString, user);
    }
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileError(null);

    // --- File Validation ---
    if (file.size > MAX_FILE_SIZE) {
        setFileError(`File is too large. Max size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`);
        return;
    }

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const isAllowed = ALLOWED_MIME_TYPES.includes(file.type) || 
                      ALLOWED_EXTENSIONS.includes(fileExtension) ||
                      file.type.startsWith('image/') ||
                      file.type.startsWith('audio/') ||
                      file.type.startsWith('video/');

    if (!isAllowed) {
        setFileError('Unsupported file type.');
        return;
    }
    
    // --- Validation Passed ---
    const dataUrl = URL.createObjectURL(file);
    setUploadedFile({ file, dataUrl });
    
    // Revoke the object URL when the component unmounts or file changes to prevent memory leaks
    return () => {
      URL.revokeObjectURL(dataUrl);
    };
  };

  const handleFileAnalysis = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);
    setFileError(null);
    let convId = currentConversationId;
    const isLiveSession = connectionState === ConnectionState.CONNECTED || connectionState === ConnectionState.CONNECTING || connectionState === ConnectionState.RECONNECTING;

    const getMimeType = (file: File): string => {
        if (file.type && file.type !== 'application/octet-stream') {
            return file.type;
        }
        const extension = '.' + file.name.split('.').pop()?.toLowerCase();
        const mimeMap: Record<string, string> = {
            '.txt': 'text/plain',
            '.csv': 'text/csv',
            '.md': 'text/markdown',
            '.pdf': 'application/pdf'
        };
        return mimeMap[extension] || file.type;
    }
    const mimeType = getMimeType(uploadedFile.file);

    if (!convId) {
        convId = `conv-${Date.now()}`;
        const newConv: Conversation = {
            id: convId,
            title: uploadedFile.file.name,
            timestamp: new Date().toISOString(),
            transcript: [],
        };
        setConversations(prev => [newConv, ...prev]);
        setCurrentConversationId(convId);
    }
    
    const base64Data = await blobToBase64(uploadedFile.file);

    const thinkingEntry: TranscriptEntry = {
        id: `model-${Date.now()}`,
        speaker: 'model',
        text: '',
        isThinking: true,
        media: {
            base64Data: base64Data,
            mimeType: mimeType,
            name: uploadedFile.file.name,
        },
    };
    
    if (isLiveSession) {
      setLiveTranscript(prev => [...prev, thinkingEntry]);
    } else {
      setConversations(prev => prev.map(c =>
        c.id === convId ? { ...c, transcript: [...c.transcript, thinkingEntry] } : c
      ));
    }
    
    try {
        const response = await fetch('/api/analyze-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64Data, mimeType }),
        });

        if (!response.ok || !response.body) {
            throw new Error(`Server error: ${response.statusText}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let analysisText = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            analysisText += decoder.decode(value, { stream: true });
            
            const updateFn = (prevTranscript: TranscriptEntry[]) => prevTranscript.map(entry =>
                entry.id === thinkingEntry.id
                    ? { ...entry, text: analysisText, isThinking: false }
                    : entry
            );

            if (isLiveSession) {
              setLiveTranscript(updateFn);
            } else {
              setConversations(prev => prev.map(c =>
                c.id === convId ? { ...c, transcript: updateFn(c.transcript) } : c
              ));
            }
        }

    } catch (err) {
       console.error("Analysis failed:", err);
        const updateFn = (prevTranscript: TranscriptEntry[]) => prevTranscript.map(entry =>
            entry.id === thinkingEntry.id
                ? { ...entry, text: "Sorry, I couldn't analyze that file.", isThinking: false }
                : entry
        );
        if (isLiveSession) {
          setLiveTranscript(updateFn);
        } else {
           setConversations(prev => prev.map(c =>
             c.id === convId ? { ...c, transcript: updateFn(c.transcript) } : c
           ));
        }
    } finally {
        setIsAnalyzing(false);
        setUploadedFile(null);
    }
  };

  // Determine which transcript to display
  const displayedTranscript =
    (connectionState === ConnectionState.CONNECTED || connectionState === ConnectionState.CONNECTING || connectionState === ConnectionState.RECONNECTING) && !isAnalyzing
      ? liveTranscript
      : activeConversation?.transcript || [];
      
  const handleExportConversation = useCallback(() => {
    if (!activeConversation) return;

    const formattedTranscript = activeConversation.transcript
      .map(entry => {
        let content = `${entry.speaker.toUpperCase()}:\n${entry.text}`;
        if (entry.media) {
            content = `[Media Uploaded: ${entry.media.name || entry.media.mimeType}]\n` + content;
        }
        return content;
      })
      .join('\n\n');
    
    const fileName = `${activeConversation.title.replace(/[\s:]+/g, '_')}.txt`;
    downloadTextFile(fileName, formattedTranscript);
  }, [activeConversation]);

  const handleDownloadNotes = useCallback((notesToDownload: string[]) => {
    if (!activeConversation || notesToDownload.length === 0) return;
    
    const formattedNotes = notesToDownload
      .map((note, index) => `Note ${index + 1}:\n-----------------\n${note}`)
      .join('\n\n\n');

    const fileName = `EVIE_Notes_${activeConversation.title.replace(/[\s:]+/g, '_')}.txt`;
    downloadTextFile(fileName, formattedNotes);
    addToast(`${notesToDownload.length} note(s) downloaded.`, 'success');
    setIsNotesModalOpen(false);
  }, [activeConversation, addToast]);

  if (!user) {
    return <Auth onAuthSuccess={handleLogin} />;
  }

  return (
    <div className="h-screen font-sans bg-slate-50 dark:bg-black text-gray-900 dark:text-gray-100 overflow-hidden flex">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <Sidebar 
        user={user}
        conversations={conversations}
        currentConversationId={currentConversationId}
        onNewConversation={handleNewConversation}
        onSelectConversation={handleSelectConversation}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(p => !p)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClearConversations={handleClearConversations}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenMusicPlayer={() => setIsMusicPlayerOpen(true)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <Header 
          conversationTitle={activeConversation?.title || "New Conversation"}
          connectionState={connectionState}
          onToggleSidebar={() => setSidebarOpen(p => !p)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onExportConversation={handleExportConversation}
          onDownloadNotes={() => setIsNotesModalOpen(true)}
          isConversationSelected={!!activeConversation}
          notesCount={currentConversationNotes.length}
        />
        <MainConversationArea 
          transcript={displayedTranscript}
          isMusicPlayerOpen={isMusicPlayerOpen}
        />
        <Footer 
           connectionState={connectionState}
           startSession={handleStartSession}
           stopSession={stopSession}
           onFileChange={handleFileChange}
           uploadedFile={uploadedFile}
           clearUploadedFile={() => { setUploadedFile(null); setFileError(null); }}
           analyzeFile={handleFileAnalysis}
           isAnalyzing={isAnalyzing}
           fileError={fileError}
           allowedFileTypes={ALLOWED_MIME_TYPES.join(',')}
           onOpenMusicPlayer={() => setIsMusicPlayerOpen(true)}
        />
        {error && <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 px-4 py-2 rounded-lg text-sm">{error}</div>}
        
        <MusicPlayer 
          isOpen={isMusicPlayerOpen} 
          onClose={() => setIsMusicPlayerOpen(false)}
          playlist={playlist}
          currentTrackIndex={currentTrackIndex}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          onSelectTrack={handleSelectTrack}
          onFilesAdded={handleFilesAdded}
          onAddTracks={handleAddTracks}
          onRemoveTrack={handleRemoveTrack}
          onReorderPlaylist={handleReorderPlaylist}
          repeatMode={repeatMode}
          isShuffle={isShuffle}
          onToggleShuffle={handleToggleShuffle}
          onSetRepeatMode={handleSetRepeatMode}
          onTrackEnd={handleTrackEnd}
        />
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={(newSettings) => setSettings(prev => ({ ...prev, ...newSettings }))}
        user={user}
        onUpdateUser={handleUpdateUser}
        onOpenAbout={() => { setIsSettingsOpen(false); setIsAboutModalOpen(true); }}
      />
       <NotesModal
        isOpen={isNotesModalOpen}
        onClose={() => setIsNotesModalOpen(false)}
        notes={currentConversationNotes}
        onDownload={handleDownloadNotes}
        conversationTitle={activeConversation?.title || 'Current Conversation'}
      />
       <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
      <LocationPermissionModal 
        isOpen={locationPermission === 'prompt'} 
        onAllow={handleAllowLocation} 
        onDeny={handleDenyLocation} 
      />
    </div>
  );
};

const Header: React.FC<{
  conversationTitle: string;
  connectionState: ConnectionState;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  onExportConversation: () => void;
  onDownloadNotes: () => void;
  isConversationSelected: boolean;
  notesCount: number;
}> = ({ conversationTitle, connectionState, onToggleSidebar, onOpenSettings, onExportConversation, onDownloadNotes, isConversationSelected, notesCount }) => {
  const getStatusText = () => {
    switch (connectionState) {
      case ConnectionState.CONNECTING: return "Connecting...";
      case ConnectionState.RECONNECTING: return "Reconnecting...";
      case ConnectionState.CONNECTED: return "Listening...";
      case ConnectionState.ERROR: return "Connection error";
      case ConnectionState.DISCONNECTED: return "Session ended";
      default: return "Ready";
    }
  };

  return (
    <header className="flex-shrink-0 flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-10">
      <div className="flex items-center gap-2">
        <button onClick={onToggleSidebar} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden">
          <MenuIcon />
        </button>
        <div>
          <h1 className="font-semibold text-lg truncate max-w-xs text-slate-800 dark:text-slate-100">{conversationTitle}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{getStatusText()}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
         <button 
            onClick={onDownloadNotes}
            disabled={notesCount === 0}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed relative" 
            aria-label="Download Notes"
          >
            <DocumentNotesIcon />
            {notesCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-xs font-medium text-white">
                    {notesCount}
                </span>
            )}
        </button>
         <button 
            onClick={onExportConversation} 
            disabled={!isConversationSelected}
            className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed" 
            aria-label="Export Conversation"
          >
          <DownloadIcon />
        </button>
        <button onClick={onOpenSettings} className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Settings">
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
};

const MainConversationArea: React.FC<{
  transcript: TranscriptEntry[];
  isMusicPlayerOpen: boolean;
}> = ({ transcript, isMusicPlayerOpen }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const isAtBottomRef = useRef(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (el) {
      // Show button if user has scrolled up more than a small threshold
      const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
      isAtBottomRef.current = isAtBottom;
      setShowScrollButton(!isAtBottom);
    }
  };

  const scrollToBottom = (behavior: 'smooth' | 'auto' = 'smooth') => {
    scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior,
    });
  }

  useEffect(() => {
    // Auto-scroll only if the user was already near the bottom
    if (isAtBottomRef.current) {
      scrollToBottom('auto');
    }
  }, [transcript]);


  if (transcript.length === 0) {
    return (
      <main className="flex-1 flex flex-col justify-center items-center text-center p-8">
        <SparklesIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
        <h1 className="text-2xl font-semibold text-gray-700 dark:text-gray-300">How can I help you today?</h1>
        <p className="text-slate-500 mt-2">Start a conversation by pressing the microphone button below or upload a file.</p>
      </main>
    );
  }

  return (
    <main 
      ref={scrollRef} 
      onScroll={handleScroll} 
      className={`flex-1 overflow-y-auto p-4 md:p-6 space-y-4 relative transition-all duration-300 ${isMusicPlayerOpen ? 'pb-52' : ''}`}
    >
      {transcript.map((entry) => (
        <TranscriptBubble key={entry.id} entry={entry} />
      ))}
      {showScrollButton && (
        <button 
          onClick={() => scrollToBottom('smooth')} 
          className="absolute bottom-4 left-1/2 -translate-x-1/2 p-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-full border border-slate-300 dark:border-slate-600 shadow-md hover:scale-110 transition-transform animate-slide-and-fade-in"
          aria-label="Scroll to bottom"
        >
          <ChevronDownIcon className="w-5 h-5" />
        </button>
      )}
    </main>
  );
};

const Footer: React.FC<{
  connectionState: ConnectionState;
  startSession: () => void;
  stopSession: () => void;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  uploadedFile: { file: File; dataUrl: string } | null;
  clearUploadedFile: () => void;
  analyzeFile: () => void;
  isAnalyzing: boolean;
  fileError: string | null;
  allowedFileTypes: string;
  onOpenMusicPlayer: () => void;
}> = ({ connectionState, startSession, stopSession, onFileChange, uploadedFile, clearUploadedFile, analyzeFile, isAnalyzing, fileError, allowedFileTypes, onOpenMusicPlayer }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleButtonClick = () => {
    if (uploadedFile) {
        analyzeFile();
    } else if (connectionState === ConnectionState.CONNECTED) {
      stopSession();
    } else {
      startSession();
    }
  };
  
  const getButtonIcon = () => {
    const iconProps = { className: "w-8 h-8" };
    if (isAnalyzing) return <LoadingIcon {...iconProps} />;
    if (uploadedFile) return <SparklesIcon {...iconProps} />;

    switch (connectionState) {
      case ConnectionState.CONNECTING:
      case ConnectionState.RECONNECTING:
        return <LoadingIcon {...iconProps} />;
      case ConnectionState.CONNECTED: return <StopIcon {...iconProps} />;
      case ConnectionState.ERROR: return <ErrorIcon {...iconProps} />;
      default: return <MicrophoneIcon {...iconProps} />;
    }
  };
  
  const getButtonClass = () => {
      if (isAnalyzing) return 'bg-purple-500 text-white';
      if (uploadedFile) return 'bg-purple-500 hover:bg-purple-600 text-white';
      switch (connectionState) {
          case ConnectionState.CONNECTED: return 'bg-red-500 hover:bg-red-600 text-white';
          case ConnectionState.RECONNECTING:
          case ConnectionState.ERROR: 
            return 'bg-yellow-500 hover:bg-yellow-600 text-white';
          default: return 'bg-blue-500 hover:bg-blue-600 text-white';
      }
  };

  const getHintText = () => {
    if (isAnalyzing) return "Analyzing file...";
    if (uploadedFile) return "Analyze file";
    switch (connectionState) {
      case ConnectionState.CONNECTED: return "Listening...";
      case ConnectionState.CONNECTING: return "Connecting to session...";
      case ConnectionState.RECONNECTING: return "Reconnecting to session...";
      default: return "Press the mic to speak";
    }
  }

  return (
    <footer className="flex-shrink-0 p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <div className="relative flex justify-center items-center">
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={onFileChange} 
          className="hidden" 
          accept={allowedFileTypes}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="absolute left-0 p-3 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
          disabled={!!uploadedFile || isAnalyzing}
          aria-label="Upload file"
        >
          <PaperclipIcon />
        </button>
        <div className="flex flex-col items-center gap-2">
            {fileError && (
              <p className="text-sm text-center text-red-600 dark:text-red-400 animate-slide-and-fade-in">{fileError}</p>
            )}
            {uploadedFile && (
              <div className="relative flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-xs animate-slide-and-fade-in">
                  {(() => {
                    if (uploadedFile.file.type.startsWith('image/')) {
                      return <img src={uploadedFile.dataUrl} alt="upload preview" className="w-10 h-10 object-cover rounded"/>;
                    }
                    if (uploadedFile.file.type.startsWith('video/')) {
                      return <video src={uploadedFile.dataUrl} className="w-10 h-10 object-cover rounded" />;
                    }
                    if (uploadedFile.file.type.startsWith('audio/')) {
                      return <div className="w-10 h-10 flex items-center justify-center bg-slate-200 dark:bg-slate-700 rounded"><MusicalNoteIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" /></div>;
                    }
                    return <div className="w-10 h-10 flex items-center justify-center bg-slate-200 dark:bg-slate-700 rounded"><DocumentIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" /></div>;
                  })()}
                  <p className="text-sm truncate text-slate-800 dark:text-slate-100">{uploadedFile.file.name}</p>
                  <button onClick={clearUploadedFile} className="p-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
                    <CloseIcon className="w-4 h-4" />
                  </button>
              </div>
            )}
           <button 
              onClick={handleButtonClick} 
              disabled={connectionState === ConnectionState.CONNECTING || connectionState === ConnectionState.RECONNECTING || isAnalyzing || !!fileError} 
              className={`p-5 rounded-full transition-all transform active:scale-95 shadow-lg ${getButtonClass()} disabled:opacity-60 disabled:cursor-not-allowed`} 
              aria-label={uploadedFile ? "Analyze file" : "Microphone"}
            >
                {getButtonIcon()}
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400">{getHintText()}</p>
        </div>
        <button
          onClick={onOpenMusicPlayer}
          className="absolute right-0 p-3 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
          disabled={isAnalyzing}
          aria-label="Open music player"
        >
          <MusicalNoteIcon />
        </button>
      </div>
    </footer>
  );
};


const TranscriptBubble: React.FC<{ entry: TranscriptEntry }> = ({ entry }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(entry.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const isUser = entry.speaker === 'user';
  
  const renderMediaInBubble = (media: Required<TranscriptEntry>['media']) => {
    const dataUrl = `data:${media.mimeType};base64,${media.base64Data}`;

    if (media.mimeType.startsWith('image/')) {
        return <img src={dataUrl} alt={media.name || 'uploaded content'} className="rounded-lg mb-2 max-w-sm" />;
    }
    if (media.mimeType.startsWith('video/')) {
        return <video src={dataUrl} controls className="rounded-lg mb-2 max-w-sm" />;
    }
    if (media.mimeType.startsWith('audio/')) {
        return <audio src={dataUrl} controls className="w-full max-w-sm mb-2" />;
    }
    
    if (media.name) {
        return (
            <div className="flex items-center gap-3 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg mb-2">
                <DocumentIcon className="w-8 h-8 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                <div className="truncate">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{media.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{media.mimeType}</p>
                </div>
            </div>
        );
    }
    return null;
  };

  return (
    <div className={`group flex items-start gap-3 animate-slide-and-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full flex-shrink-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
          <SparklesIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </div>
      )}
      
      <div className={`max-w-xl w-full flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`relative p-3 rounded-2xl ${isUser ? 'bg-blue-500 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none shadow-sm'}`}>
          
          {entry.media && renderMediaInBubble(entry.media)}

          {entry.isThinking ? (
            <div className="flex items-center justify-center p-2">
              <div className="w-2 h-2 bg-slate-500 rounded-full thinking-dot"></div>
              <div className="w-2 h-2 bg-slate-500 rounded-full thinking-dot"></div>
              <div className="w-2 h-2 bg-slate-500 rounded-full thinking-dot"></div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap">{entry.text}</p>
          )}
          
          <div className="absolute -bottom-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-slate-700 p-1 rounded-full border border-slate-200 dark:border-slate-600 shadow-sm text-slate-600 dark:text-slate-300">
             <button onClick={handleCopy} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-full">{copied ? <span className="text-xs px-1">Copied!</span> : <CopyIcon className="w-4 h-4" />}</button>
             <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-full"><ThumbsUpIcon className="w-4 h-4" /></button>
             <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-full"><ThumbsDownIcon className="w-4 h-4" /></button>
          </div>
        </div>

        {isUser && entry.metrics && <EmotionalMetrics metrics={entry.metrics} />}
        {!isUser && entry.disclaimer && <Disclaimer text={entry.disclaimer} />}
        {!isUser && entry.sources && <Sources sources={entry.sources} />}
      </div>

      {isUser && (
         <div className="w-8 h-8 rounded-full flex-shrink-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </div>
      )}
    </div>
  )
};

const EmotionalMetrics: React.FC<{metrics: TranscriptEntry['metrics']}> = ({ metrics }) => (
  <div className="mt-2 w-full max-w-xs p-2 bg-white/50 dark:bg-slate-800/50 rounded-lg space-y-1 text-xs">
    <p className="font-semibold text-slate-600 dark:text-slate-300">Emotional Metrics</p>
    {Object.entries(metrics!).map(([key, value]) => (
      <div key={key} className="flex items-center gap-2">
        <span className="w-16 capitalize text-slate-500 dark:text-slate-400">{key}</span>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
          <div className="bg-blue-400 h-1.5 rounded-full" style={{width: `${value}%`}}></div>
        </div>
      </div>
    ))}
  </div>
);

const Disclaimer: React.FC<{text: string}> = ({ text }) => (
    <div className="mt-2 w-full max-w-xl p-2.5 bg-yellow-50 dark:bg-yellow-900/50 rounded-lg text-xs flex items-start gap-2">
        <InformationCircleIcon className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
        <p className="text-yellow-700 dark:text-yellow-300">{text}</p>
    </div>
);

const Sources: React.FC<{sources: TranscriptEntry['sources']}> = ({ sources }) => (
  <div className="mt-2 w-full text-xs">
    <p className="font-semibold mb-1 text-slate-600 dark:text-slate-300">Sources:</p>
    <div className="flex flex-wrap gap-2">
      {sources!.map((source, i) => (
        <a href={source.uri} target="_blank" rel="noopener noreferrer" key={i} className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 max-w-xs text-slate-700 dark:text-slate-300">
          <LinkIcon className="w-3 h-3 flex-shrink-0 text-slate-500" />
          <span className="truncate">{source.title}</span>
        </a>
      ))}
    </div>
  </div>
);

const LocationPermissionModal: React.FC<{
  isOpen: boolean;
  onAllow: () => void;
  onDeny: () => void;
}> = ({ isOpen, onAllow, onDeny }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm animate-slide-and-fade-in text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <MapPinIcon className="w-12 h-12 mx-auto text-blue-500 mb-4" />
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Enhance Your Experience</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            To give you accurate local updates like weather, headlines, and trending music, may I access your location?
          </p>
        </div>
        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onAllow}
            className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
          >
            Allow Location
          </button>
          <button
            onClick={onDeny}
            className="w-full px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;