import React, { useState, useEffect } from 'react';
import { User, Voice, AVAILABLE_VOICES, Settings } from '../types';
import { CloseIcon } from './Icons';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSettingsChange: (settings: Partial<Settings>) => void;
  user: User;
  onUpdateUser: (user: User) => void;
  onOpenAbout: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  user,
  onUpdateUser,
  onOpenAbout,
}) => {
  const [displayName, setDisplayName] = useState(user.displayName || '');

  useEffect(() => {
    if (isOpen) {
        setDisplayName(user.displayName || '');
    }
  }, [isOpen, user.displayName]);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateUser({ ...user, displayName });
    // Note: Voice and AI Provider are already updated via their own onChange handlers
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md m-4 animate-slide-and-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div>
             <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Profile</h3>
             <label htmlFor="display-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Display Name
            </label>
            <input
              id="display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="How should we call you?"
            />
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700"></div>
          <div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">AI Provider</h3>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-700 p-1">
              <button onClick={() => onSettingsChange({ aiProvider: 'gemini' })} className={`w-1/2 py-1.5 text-sm font-semibold rounded-md transition-all ${settings.aiProvider === 'gemini' ? 'bg-white dark:bg-slate-800 shadow text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}>Gemini</button>
              <button onClick={() => onSettingsChange({ aiProvider: 'hume' })} className={`w-1/2 py-1.5 text-sm font-semibold rounded-md transition-all ${settings.aiProvider === 'hume' ? 'bg-white dark:bg-slate-800 shadow text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}>Hume AI</button>
            </div>
            {settings.aiProvider === 'hume' && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/50 rounded-lg text-center">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Hume AI is configured securely on the backend. No user keys are required.
                </p>
              </div>
            )}
             <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred voice communication provider.
            </p>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700"></div>
          <div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Conversation</h3>
            <label htmlFor="voice-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Assistant Voice
            </label>
            <select
              id="voice-select"
              value={settings.voice}
              onChange={(e) => onSettingsChange({ voice: e.target.value as Voice })}
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={settings.aiProvider === 'hume'}
            >
              {AVAILABLE_VOICES.map((voice) => (
                <option key={voice} value={voice}>
                  {voice}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {settings.aiProvider === 'hume' ? 'Hume AI manages voices automatically.' : "Choose the voice for the AI assistant's responses."}
            </p>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700"></div>
           <div className="text-center">
              <button
                  onClick={onOpenAbout}
                  className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                  About EVIE
              </button>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Learn more about features and privacy.
              </p>
          </div>
        </div>
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/50 text-right rounded-b-xl">
             <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
              >
                Save & Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;