import React, { useState, useEffect } from 'react';
import { CloseIcon, DocumentNotesIcon } from './Icons';

interface NotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: string[];
  onDownload: (selectedNotes: string[]) => void;
  conversationTitle: string;
}

const NotesModal: React.FC<NotesModalProps> = ({ isOpen, onClose, notes, onDownload, conversationTitle }) => {
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);

  // Reset selection when modal opens or notes change
  useEffect(() => {
    if (isOpen) {
      setSelectedNotes([]);
    }
  }, [isOpen, notes]);

  if (!isOpen) return null;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedNotes(notes);
    } else {
      setSelectedNotes([]);
    }
  };

  const handleNoteSelection = (note: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedNotes(prev => [...prev, note]);
    } else {
      setSelectedNotes(prev => prev.filter(n => n !== note));
    }
  };
  
  const handleDownloadClick = () => {
    onDownload(selectedNotes);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg m-4 animate-slide-and-fade-in flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <DocumentNotesIcon className="w-6 h-6 text-blue-500"/>
            <div>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Conversation Notes</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">{conversationTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        
        {notes.length > 0 ? (
          <>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700 mb-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={selectedNotes.length === notes.length}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  Select All
                </label>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedNotes.length} of {notes.length} selected
                </p>
              </div>
              <ul className="space-y-4">
                {notes.map((note, index) => (
                  <li key={index} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <input
                      type="checkbox"
                      checked={selectedNotes.includes(note)}
                      onChange={(e) => handleNoteSelection(note, e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 mt-1"
                    />
                    <p className="flex-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{note}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 text-right rounded-b-xl flex-shrink-0">
              <button
                onClick={handleDownloadClick}
                disabled={selectedNotes.length === 0}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Download Selected
              </button>
            </div>
          </>
        ) : (
          <div className="p-10 text-center">
            <p className="text-slate-500 dark:text-slate-400">No notes have been created in this conversation yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesModal;