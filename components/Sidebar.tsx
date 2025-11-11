import React, { useState, useEffect, useMemo } from 'react';
import { Conversation, User } from '../types';
import { LogoutIcon, UserIcon, SunIcon, MoonIcon, TrashIcon, SearchIcon, MusicalNoteIcon } from './Icons';

interface SidebarProps {
  user: User;
  conversations: Conversation[];
  currentConversationId: string | null;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onLogout: () => void;
  isOpen: boolean;
  onToggle: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onClearConversations: () => void;
  onOpenSettings: () => void;
  onOpenMusicPlayer: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  user,
  conversations,
  currentConversationId,
  onNewConversation,
  onSelectConversation,
  onLogout,
  isOpen,
  onToggle,
  theme,
  onToggleTheme,
  onClearConversations,
  onOpenSettings,
  onOpenMusicPlayer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300); // 300ms delay

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const filteredConversations = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return conversations;
    }
    const lowercasedQuery = debouncedQuery.toLowerCase();
    return conversations.filter(conv => {
      const titleMatch = conv.title.toLowerCase().includes(lowercasedQuery);
      if (titleMatch) return true;

      const contentMatch = conv.transcript.some(entry => 
        entry.text.toLowerCase().includes(lowercasedQuery)
      );
      return contentMatch;
    });
  }, [conversations, debouncedQuery]);

  return (
    <>
        {/* Overlay for mobile */}
        {isOpen && (
            <div 
                onClick={onToggle}
                className="fixed inset-0 bg-black/30 z-20 md:hidden"
                aria-hidden="true"
            ></div>
        )}
        <aside className={`absolute md:relative inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col flex transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <button
                    onClick={onNewConversation}
                    className="w-full text-left px-3 py-2 rounded-md font-semibold bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                >
                    + New Conversation
                </button>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                    </div>
                    <input
                        type="search"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-md border border-transparent focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition"
                    />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredConversations.length > 0 ? (
                    filteredConversations.map(conv => (
                        <button
                            key={conv.id}
                            onClick={() => onSelectConversation(conv.id)}
                            className={`w-full text-left px-3 py-2 rounded-md truncate text-sm transition-colors ${
                                conv.id === currentConversationId
                                    ? 'bg-slate-200 dark:bg-slate-700'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                        >
                            {conv.title}
                        </button>
                    ))
                ) : (
                    <div className="text-center py-4">
                        <p className="text-sm text-slate-500 dark:text-slate-400">No results found.</p>
                    </div>
                )}
            </div>
            <div className="p-3 border-t border-slate-200 dark:border-slate-800">
                <div className="grid grid-cols-3 gap-2 mb-3">
                    <button
                        onClick={onToggleTheme}
                        className="flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    >
                        {theme === 'light' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                    </button>
                    <button
                        onClick={onOpenMusicPlayer}
                        className="flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label="Open Music Player"
                    >
                        <MusicalNoteIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={onClearConversations}
                        className="flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 transition-colors"
                        aria-label="Clear all conversations"
                    >
                       <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <button onClick={onOpenSettings} className="flex items-center gap-2 flex-1 text-left p-2">
                        <div className="w-8 h-8 rounded-full flex-shrink-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                            <UserIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                        </div>
                        <p className="text-sm font-medium truncate">{user.displayName || user.email}</p>
                    </button>
                    <button
                        onClick={onLogout}
                        className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700"
                        aria-label="Logout"
                    >
                        <LogoutIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </aside>
    </>
  );
};

export default Sidebar;