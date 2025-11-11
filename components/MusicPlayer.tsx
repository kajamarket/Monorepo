import React, { useState, useRef, useEffect } from 'react';
import { 
    PlayIcon, PauseIcon, ForwardIcon, BackwardIcon, SpeakerWaveIcon, 
    SpeakerXMarkIcon, MusicalNoteIcon, ChevronDownIcon,
    ShuffleIcon, RepeatIcon, RepeatOneIcon, SearchIcon, PlusIcon, LoadingIcon, LinkIcon, TrashIcon, Bars2Icon
} from './Icons';
import { Track } from '../types';

// Custom hook to handle clicks outside a specified element
const useOnClickOutside = (
  ref: React.RefObject<HTMLElement>,
  handler: (event: MouseEvent | TouchEvent) => void
) => {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      // Do nothing if clicking ref's element or descendent elements
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
};

interface MusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  playlist: Track[];
  currentTrackIndex: number | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSelectTrack: (index: number) => void;
  onFilesAdded: (files: File[]) => void;
  onAddTracks: (tracks: Track[], playFirst?: boolean) => void;
  onRemoveTrack: (index: number) => void;
  onReorderPlaylist: (reorderedPlaylist: Track[]) => void;
  repeatMode: 'none' | 'one' | 'all';
  isShuffle: boolean;
  onToggleShuffle: () => void;
  onSetRepeatMode: () => void;
  onTrackEnd: () => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  isOpen, onClose, playlist, currentTrackIndex, isPlaying, 
  onPlayPause, onNext, onPrev, onSelectTrack, onFilesAdded, onAddTracks,
  onRemoveTrack, onReorderPlaylist, repeatMode, isShuffle, onToggleShuffle, 
  onSetRepeatMode, onTrackEnd
}) => {
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [view, setView] = useState<'playlist' | 'search'>('playlist');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [localResults, setLocalResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Drag and Drop state
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [dragOverItemIndex, setDragOverItemIndex] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const lastVolume = useRef(1);
  
  // Close the player when clicking outside of it
  useOnClickOutside(playerContainerRef, () => {
    if (isOpen) {
      onClose();
    }
  });

  useEffect(() => {
      if (isOpen) {
          setView('playlist');
      }
  }, [isOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const currentTrack = currentTrackIndex !== null ? playlist[currentTrackIndex] : null;

    if (currentTrack) {
        if (audio.src !== currentTrack.url) {
            audio.src = currentTrack.url;
            audio.load();
            setProgress(0);
        }
    } else {
        audio.src = '';
        audio.removeAttribute('src');
        audio.load();
        setProgress(0);
        setDuration(0);
        return;
    }
    
    if (isPlaying) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.error(`Playback failed for track ${currentTrack?.name}:`, error);
            });
        }
    } else {
        audio.pause();
    }
  }, [currentTrackIndex, isPlaying, playlist]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);
  
  const formatTime = (time: number) => {
    if (isNaN(time) || !isFinite(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
        onFilesAdded(Array.from(files));
    }
    if (event.target) {
        event.target.value = "";
    }
  };

  const handleProgressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = Number(event.target.value);
      audioRef.current.currentTime = newTime;
      setProgress(newTime);
    }
  };
  
  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(event.target.value);
    setVolume(newVolume);
    if (newVolume > 0) setIsMuted(false);
  };
  
  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(lastVolume.current > 0 ? lastVolume.current : 0.5);
    } else {
      lastVolume.current = volume;
      setIsMuted(true);
      setVolume(0);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
        setLocalResults([]);
        setSearchResults([]);
        return;
    }

    // --- Local Search ---
    const lowerQuery = trimmedQuery.toLowerCase();
    const filteredLocal = playlist.filter(track => 
        track.name.toLowerCase().includes(lowerQuery) || 
        track.artist?.toLowerCase().includes(lowerQuery)
    );
    setLocalResults(filteredLocal);

    // --- Online Search ---
    setIsSearching(true);
    setSearchError(null);
    setSearchResults([]);
    try {
        const response = await fetch(`/api/search-music?q=${encodeURIComponent(trimmedQuery)}`);
        
        if (!response.ok) {
            throw new Error(`Search failed. Please try again later.`);
        }

        const results: Track[] = await response.json();
        setSearchResults(results);
        
        if (results.length === 0 && filteredLocal.length === 0) {
            setSearchError("No results found for your query.");
        }
    } catch (error: any) {
        console.error("Search failed:", error);
        setSearchError(error.message || 'An unexpected error occurred during the search.');
    } finally {
        setIsSearching(false);
    }
  };

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    e.preventDefault();
    if (index !== dragOverItemIndex) {
        setDragOverItemIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    if (draggedItemIndex === null || dragOverItemIndex === null || draggedItemIndex === dragOverItemIndex) {
        return;
    }

    const items = [...playlist];
    const [draggedItem] = items.splice(draggedItemIndex, 1);
    items.splice(dragOverItemIndex, 0, draggedItem);
    
    onReorderPlaylist(items);
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
    setDragOverItemIndex(null);
  };

  const currentTrack = currentTrackIndex !== null ? playlist[currentTrackIndex] : null;

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setProgress(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={onTrackEnd}
        loop={repeatMode === 'one'}
      />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="audio/*"
        multiple
      />
      <div
        ref={playerContainerRef}
        className={`absolute bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-t-xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="max-w-7xl mx-auto p-4">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold flex items-center gap-2"><MusicalNoteIcon className="w-5 h-5" /> Music Player</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                    <ChevronDownIcon className="w-6 h-6" />
                </button>
            </div>

          {playlist.length === 0 && view === 'playlist' ? (
            <div className="text-center py-8">
              <p className="mb-4 text-slate-500">No music loaded. Add local files or search online.</p>
              <div className="flex justify-center gap-4">
                <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600">
                    Add Local Music
                </button>
                 <button onClick={() => setView('search')} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700">
                    Search Music
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Track Info */}
              <div className="flex items-center gap-3 min-w-0">
                 <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {currentTrack?.albumArtUrl ? (
                      <img src={currentTrack.albumArtUrl} alt={currentTrack.name} className="w-full h-full object-cover" />
                    ) : (
                      <MusicalNoteIcon className="w-6 h-6 text-slate-600 dark:text-slate-300"/>
                    )}
                 </div>
                 <div className="truncate">
                    <p className="font-semibold truncate">{currentTrack?.name || 'No track selected'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{currentTrack?.artist || '---'}</p>
                 </div>
              </div>

              {/* Player Controls */}
              <div className="flex flex-col items-center justify-center">
                 <div className="flex items-center gap-4">
                    <button onClick={onToggleShuffle} className={`p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 ${isShuffle ? 'text-blue-500' : ''}`} title={isShuffle ? 'Shuffle On' : 'Shuffle Off'}>
                      <ShuffleIcon className="w-5 h-5" />
                    </button>
                    <button onClick={onPrev} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"><BackwardIcon className="w-6 h-6" /></button>
                    <button onClick={onPlayPause} className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 shadow-lg">
                        {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
                    </button>
                    <button onClick={onNext} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"><ForwardIcon className="w-6 h-6" /></button>
                    <button onClick={() => onSetRepeatMode()} className={`p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 ${repeatMode !== 'none' ? 'text-blue-500' : ''}`} title={`Repeat: ${repeatMode}`}>
                      {repeatMode === 'one' ? <RepeatOneIcon className="w-5 h-5" /> : <RepeatIcon className="w-5 h-5" />}
                    </button>
                 </div>
                 <div className="w-full max-w-xs flex items-center gap-2 mt-2 text-xs">
                    <span>{formatTime(progress)}</span>
                    <input type="range" min="0" max={duration || 1} value={progress} onChange={handleProgressChange} className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"/>
                    <span>{formatTime(duration)}</span>
                 </div>
              </div>
              
              {/* Volume */}
              <div className="relative flex items-center justify-end group">
                <div className="absolute bottom-full right-0 mb-4 p-4 h-36 w-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-lg shadow-lg hidden group-hover:flex items-center justify-center">
                    <input 
                        type="range" 
                        min="0" max="1" step="0.01" 
                        value={isMuted ? 0 : volume} 
                        onChange={handleVolumeChange} 
                        className="w-24 h-2 appearance-none cursor-pointer accent-blue-500 origin-center -rotate-90"
                    />
                </div>
                <button onClick={toggleMute} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                  {isMuted || volume === 0 ? <SpeakerXMarkIcon className="w-6 h-6" /> : <SpeakerWaveIcon className="w-6 h-6" />}
                </button>
              </div>

            </div>
          )}

          <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center border-b border-slate-200 dark:border-slate-700 mb-2">
                <button onClick={() => setView('playlist')} className={`px-3 py-2 text-sm font-medium ${view === 'playlist' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700'}`}>
                    Queue
                </button>
                <button onClick={() => setView('search')} className={`px-3 py-2 text-sm font-medium ${view === 'search' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700'}`}>
                    Search
                </button>
            </div>
            
            <div className="max-h-48 overflow-y-auto">
              {view === 'playlist' && (
                <>
                  {playlist.length > 0 ? (
                    <ul>
                      {playlist.map((track, index) => {
                         const isDragging = draggedItemIndex === index;
                         const isDragTarget = dragOverItemIndex === index;
                         const transform = isDragging ? 'scale(0.95)' : 'scale(1)';
                         const border = isDragTarget && draggedItemIndex !== null && draggedItemIndex < index ? 'border-b-2 border-blue-500' : 
                                        isDragTarget && draggedItemIndex !== null && draggedItemIndex > index ? 'border-t-2 border-blue-500' : 'border-b-2 border-transparent';
                        return (
                          <li key={track.id} draggable onDragStart={(e) => handleDragStart(e, index)} onDragOver={(e) => handleDragOver(e, index)} onDrop={handleDrop} onDragEnd={handleDragEnd} onDragLeave={() => setDragOverItemIndex(null)}
                            className={`group flex items-center justify-between gap-2 transition-all ${isDragging ? 'opacity-50 bg-slate-200 dark:bg-slate-700' : ''} ${border}`} style={{ transform }}>
                              <button onClick={() => onSelectTrack(index)} className={`w-full text-left p-1.5 rounded-md text-sm flex items-center gap-3 ${index === currentTrackIndex ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                                  <Bars2Icon className="w-5 h-5 text-slate-400 cursor-grab group-hover:text-slate-600"/>
                                  <div className="truncate flex-1">
                                    <p className="truncate">{track.name}</p>
                                    <p className="text-xs text-slate-500 truncate">{track.artist}</p>
                                  </div>
                                  {index === currentTrackIndex && isPlaying && <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>}
                              </button>
                              <button onClick={() => onRemoveTrack(index)} className="p-2 rounded-full text-slate-500 hover:bg-red-100 dark:hover:bg-red-900/50 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100" title="Remove track">
                                  <TrashIcon className="w-4 h-4" />
                              </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : <p className="text-center text-sm text-slate-500 py-4">Your queue is empty.</p>}
                   <button onClick={() => fileInputRef.current?.click()} className="mt-2 w-full px-2 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                      + Add local songs
                   </button>
                </>
              )}
              {view === 'search' && (
                 <div>
                    <form onSubmit={handleSearch} className="flex gap-2 mb-2 p-1">
                        <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search local & online tracks..." className="flex-1 w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-md border border-transparent focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition" />
                        <button type="submit" disabled={isSearching} className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2">
                           {isSearching ? <LoadingIcon className="w-5 h-5"/> : <SearchIcon className="w-5 h-5"/>}
                        </button>
                    </form>
                    {isSearching && <div className="text-center py-4"><LoadingIcon className="w-8 h-8 mx-auto text-slate-400"/></div>}
                    {searchError && <p className="text-center py-4 text-sm text-red-500">{searchError}</p>}
                    
                    {localResults.length > 0 && (
                        <div className="mb-4">
                            <h3 className="px-1.5 mb-1 font-semibold text-sm text-slate-600 dark:text-slate-300">In Your Playlist</h3>
                            <ul>{localResults.map(track => {
                                const indexInPlaylist = playlist.findIndex(p => p.id === track.id);
                                return (
                                <li key={track.id} className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50">
                                    <div className="truncate flex-1">
                                        <p className="font-semibold text-sm truncate">{track.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{track.artist}</p>
                                    </div>
                                    <button onClick={() => onSelectTrack(indexInPlaylist)} className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-500" title="Play Now">
                                        <PlayIcon className="w-5 h-5"/>
                                    </button>
                                </li>
                                )
                            })}</ul>
                        </div>
                    )}

                    {searchResults.length > 0 && (
                       <div className={localResults.length > 0 ? "border-t border-slate-200 dark:border-slate-700 pt-3" : ""}>
                            <h3 className="px-1.5 mb-1 font-semibold text-sm text-slate-600 dark:text-slate-300">Online Results</h3>
                            <ul>
                                {searchResults.map(track => (
                                   <li key={track.id} className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800/50">
                                       <div className="truncate flex-1">
                                            <p className="font-semibold text-sm truncate">{track.name}</p>
                                            <p className="text-xs text-slate-500 truncate">{track.artist} • <span className="capitalize">{track.source.replace('-', ' ')}</span></p>
                                       </div>
                                       <a href={track.sourceUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" title="View Source">
                                          <LinkIcon className="w-4 h-4 text-slate-500"/>
                                       </a>
                                       <button onClick={() => onAddTracks([track], true)} className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-500" title="Play Now">
                                          <PlayIcon className="w-5 h-5"/>
                                       </button>
                                       <button onClick={() => onAddTracks([track])} className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" title="Add to Queue">
                                          <PlusIcon className="w-5 h-5"/>
                                       </button>
                                   </li>
                               ))}
                           </ul>
                       </div>
                    )}
                 </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MusicPlayer;