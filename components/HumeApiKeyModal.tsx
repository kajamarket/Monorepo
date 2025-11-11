import React, { useState, useEffect } from 'react';
import { CloseIcon, SparklesIcon } from './Icons';

interface HumeApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apiKey: string, clientSecret: string) => void;
  currentApiKey?: string;
  currentClientSecret?: string;
}

const HumeApiKeyModal: React.FC<HumeApiKeyModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentApiKey,
  currentClientSecret
}) => {
  const [apiKey, setApiKey] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setApiKey(currentApiKey || '');
      setClientSecret(currentClientSecret || '');
      setError('');
    }
  }, [isOpen, currentApiKey, currentClientSecret]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!apiKey.trim() || !clientSecret.trim()) {
      setError('Both API Key and Client Secret are required.');
      return;
    }
    onSave(apiKey, clientSecret);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md m-4 animate-slide-and-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-yellow-500" />
            Hume AI API Keys
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Please enter your Hume API Key and Client Secret to enable voice communication. These keys will be stored securely in your browser's local storage for this session.
          </p>
          <div>
            <label htmlFor="hume-api-key" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              API Key
            </label>
            <input
              id="hume-api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your Hume API Key"
            />
          </div>
          <div>
            <label htmlFor="hume-client-secret" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Client Secret
            </label>
            <input
              id="hume-client-secret"
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your Hume Client Secret"
            />
          </div>
           {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 rounded-b-xl">
             <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800"
              >
                Cancel
            </button>
             <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
              >
                Save Keys
            </button>
        </div>
      </div>
    </div>
  );
};

export default HumeApiKeyModal;
