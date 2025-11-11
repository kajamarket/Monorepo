import React from 'react';
import { CloseIcon, SparklesIcon, MicrophoneIcon, PaperclipIcon, ClockIcon, DocumentNotesIcon, CalendarDaysIcon, LinkIcon, MusicalNoteIcon, UserIcon } from './Icons';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FeatureItem: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-500">
            {icon}
        </div>
        <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
        </div>
    </div>
);


const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl m-4 animate-slide-and-fade-in flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-3">
              <SparklesIcon className="w-6 h-6 text-blue-500" />
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">About EVIE</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-6">
            <div className="text-center">
                <p className="text-lg text-slate-700 dark:text-slate-300">
                    Welcome to EVIE (Emphatic Voice Interface Entity), your personal AI companion designed for seamless and natural interaction.
                </p>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Core Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FeatureItem 
                        icon={<MicrophoneIcon className="w-5 h-5"/>} 
                        title="Real-Time Voice Conversation" 
                        description="Engage in fluid, natural conversations. Just press the mic and speak."
                    />
                    <FeatureItem 
                        icon={<PaperclipIcon className="w-5 h-5"/>} 
                        title="Advanced File Analysis" 
                        description="Upload and discuss documents, images, audio, and video files."
                    />
                     <FeatureItem 
                        icon={<ClockIcon className="w-5 h-5"/>} 
                        title="Productivity Tools" 
                        description="Set alarms, start timers, create notes, and generate calendar events with simple voice commands."
                    />
                     <FeatureItem 
                        icon={<LinkIcon className="w-5 h-5"/>} 
                        title="Web-Connected Intelligence" 
                        description="Get up-to-date answers and browse information from the web."
                    />
                     <FeatureItem 
                        icon={<MusicalNoteIcon className="w-5 h-5"/>} 
                        title="Integrated Music Player" 
                        description="Load and manage your local music library and control playback by voice."
                    />
                     <FeatureItem 
                        icon={<UserIcon className="w-5 h-5"/>} 
                        title="Personalized Experience" 
                        description="EVIE remembers your preferences and conversation history for a truly contextual interaction."
                    />
                </div>
            </div>
            
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Our Technology</h3>
                 <p className="text-sm text-slate-600 dark:text-slate-400">
                    EVIE is built on a sophisticated intelligence platform, allowing it to deeply understand context from voice, text, and even files. This enables EVIE to provide uniquely intelligent and relevant responses. The live conversation feature is specially designed for low-latency, creating a remarkably responsive and human-like chat experience.
                </p>
            </div>
            
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                 <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Privacy & Data</h3>
                 <p className="text-sm text-slate-600 dark:text-slate-400">
                    Coming soon
                </p>
            </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 text-right rounded-b-xl flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;