import React from 'react';

export const MicrophoneIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5a3.75 3.75 0 0 1 3.75 3.75v3.75a3.75 3.75 0 0 1-7.5 0V8.25A3.75 3.75 0 0 1 12 4.5zM12 15.75V19.5m-3.75 0h7.5" />
  </svg>
);

export const StopIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 0 1 7.5 5.25h9a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-9Z" />
  </svg>
);

export const LoadingIcon: React.FC<{className?: string}> = ({className="w-6 h-6 animate-spin"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className={className}>
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export const ErrorIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
    </svg>
);

export const UserIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
    </svg>
);

export const SparklesIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m9.813 5.146 4.374 4.374m-4.374 0 4.374-4.374M1.5 15.75l4.374-4.374 4.374 4.374-4.374 4.374L1.5 15.75ZM22.5 15.75l-4.374-4.374-4.374 4.374 4.374 4.374L22.5 15.75Z" />
    </svg>
);

export const MenuIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </svg>
);

export const ShareIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.195.025.39.042.583.05a2.25 2.25 0 0 1 2.083 2.186m-2.666-2.236a2.25 2.25 0 0 0-2.083 2.186m2.083-2.186a2.25 2.25 0 0 1 2.083-2.186m-2.083 2.186c-.195.025-.39.042-.583.05m2.083-2.186a2.25 2.25 0 0 0-2.083-2.186m0 2.186a2.25 2.25 0 0 1-2.083-2.186m2.666 2.236c.612-.084 1.17-.234 1.683-.44a2.25 2.25 0 0 1 2.083-2.186m-2.083 2.186a2.25 2.25 0 0 0 2.083 2.186m0 2.186a2.25 2.25 0 0 1-2.083 2.186m0-2.186a2.25 2.25 0 0 0-2.083-2.186" />
  </svg>
);

export const DownloadIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

export const PaperclipIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.122 2.122l7.81-7.81" />
  </svg>
);

export const CopyIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m9.375 2.25-3-3m0 0-3 3m3-3v11.25" />
  </svg>
);

export const ThumbsUpIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.59-11.25h.008v.008h-.008V8.25Z" />
  </svg>
);

export const ThumbsDownIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533.446 2.031 1.08a9.041 9.041 0 0 0 2.861 2.4c.723.384 1.35.956 1.653 1.715a4.498 4.498 0 0 1 .322 1.672v2.75a.75.75 0 0 0 .75.75 2.25 2.25 0 0 0 2.25-2.25c0-1.152-.26-2.243-.723-3.218-.266-.558.107-1.282.725-1.282m0 0h3.126c1.026 0 1.945-.694 2.054-1.715.045-.422.068.85.068 1.285a11.95 11.95 0 0 0-2.649-7.521c-.388-.482-.987-.729-1.605-.729H13.48c-.483 0-.964.078-1.423-.23l-3.114 1.04a4.501 4.501 0 0 1-1.423-.23H5.904m10.59 11.25h.008v.008h-.008V15.75Z" />
  </svg>
);

export const LinkIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
  </svg>
);

export const LogoutIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H21" />
  </svg>
);

export const SunIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-6.364-.386 1.591-1.591M3 12h2.25m.386-6.364 1.591 1.591M12 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
  </svg>
);

export const MoonIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
  </svg>
);

export const SettingsIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-1.007 1.11-1.227l.983-.393a2.25 2.25 0 0 1 2.573 1.056l.54 1.292a2.25 2.25 0 0 0 2.163 1.442l1.32.14a2.25 2.25 0 0 1 1.764 2.82l-.242 1.211a2.25 2.25 0 0 0 1.158 2.592l1.212.482a2.25 2.25 0 0 1 .97 2.631l-.426 1.278a2.25 2.25 0 0 0-.158 2.375l.426 1.278a2.25 2.25 0 0 1-.97 2.631l-1.212.482a2.25 2.25 0 0 0-1.158 2.592l.242 1.211a2.25 2.25 0 0 1-1.764 2.82l-1.32.14a2.25 2.25 0 0 0-2.163 1.442l-.54 1.292a2.25 2.25 0 0 1-2.573 1.056l-.983-.393a2.25 2.25 0 0 0-1.11-1.227l-1.212-.483a2.25 2.25 0 0 1-1.158-2.592l.242-1.211a2.25 2.25 0 0 0-1.764-2.82l-1.32-.14a2.25 2.25 0 0 0-2.163-1.442l-.54-1.292a2.25 2.25 0 0 1 .97-2.631l1.212-.483a2.25 2.25 0 0 0 1.158-2.592l-.242-1.211a2.25 2.25 0 0 1 1.764-2.82l1.32-.14a2.25 2.25 0 0 0 2.163-1.442l.54-1.292a2.25 2.25 0 0 1 1.573-1.056l.983.393a2.25 2.25 0 0 0 1.11 1.227l1.212.483a2.25 2.25 0 0 1 1.158 2.592l-.242 1.211a2.25 2.25 0 0 0 1.764 2.82l1.32.14a2.25 2.25 0 0 0 2.163 1.442l.54 1.292a2.25 2.25 0 0 1 .97 2.631l0 0" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
  </svg>
);

export const CloseIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

export const TrashIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
  </svg>
);

export const ChevronDownIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

export const ChevronUpIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
    </svg>
);

export const InformationCircleIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
  </svg>
);

export const MapPinIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
    </svg>
);

export const DocumentIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
  </svg>
);

export const MusicalNoteIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163v-1.632a2.25 2.25 0 0 0-1.632-2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 1 19.5 5.25v1.632" />
    </svg>
);

export const SearchIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

export const PlusIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

export const CheckCircleIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);

export const ClockIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);

export const CalendarDaysIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0h18M-4.5 12h22.5" />
    </svg>
);

export const ClipboardDocumentIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 0 1-2.25 2.25H9.75A2.25 2.25 0 0 1 7.5 4.5v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
    </svg>
);

export const DocumentNotesIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z" />
    </svg>
);

// --- Music Player Icons ---
export const PlayIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L7.279 20.99c-1.25.72-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
  </svg>
);

export const PauseIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 0 1 .75-.75H9a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V5.25Zm7.5 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75V5.25Z" clipRule="evenodd" />
  </svg>
);

export const BackwardIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.75 5.25a.75.75 0 0 0-1.5 0v12a.75.75 0 0 0 1.5 0v-12Z" />
    <path d="M8.03 4.01a.75.75 0 0 0-1.28.53v14.92a.75.75 0 0 0 1.28.53l8.536-4.926a.75.75 0 0 0 0-1.06L8.03 4.01Z" />
  </svg>
);

export const ForwardIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M5.25 5.25a.75.75 0 0 1 1.5 0v12a.75.75 0 0 1-1.5 0v-12Z" />
    <path d="M15.97 4.01a.75.75 0 0 1 1.28.53v14.92a.75.75 0 0 1-1.28.53l-8.536-4.926a.75.75 0 0 1 0-1.06l8.536-4.926Z" />
  </svg>
);

export const SpeakerWaveIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M13.5 4.06c0-1.336-1.616-2.005-2.597-1.005l-4.144 4.144H3.75a.75.75 0 0 0-.75.75v6.12c0 .414.336.75.75.75h2.25l4.144 4.144c.98.98 2.597.33 2.597-1.005V4.06Z" />
    <path d="M16.088 12c0-2.362-1.52-4.436-3.738-5.142a.75.75 0 0 0-.85.642v10.003a.75.75 0 0 0 .85.642c2.218-.706 3.738-2.78 3.738-5.142Z" />
    <path d="M18.78 12c0-3.593-2.31-6.666-5.462-7.854a.75.75 0 0 0-.612.332v15.044a.75.75 0 0 0 .612.332C16.47 18.666 18.78 15.593 18.78 12Z" />
  </svg>
);

export const SpeakerXMarkIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M13.5 4.06c0-1.336-1.616-2.005-2.597-1.005l-4.144 4.144H3.75a.75.75 0 0 0-.75.75v6.12c0 .414.336.75.75.75h2.25l4.144 4.144c.98.98 2.597.33 2.597-1.005V4.06Z" />
    <path d="M17.34 17.34a.75.75 0 1 0-1.06-1.06l-2.652 2.652a.75.75 0 1 0 1.06 1.06l2.652-2.652Zm-1.06-2.122a.75.75 0 0 0 1.06-1.06l-2.652-2.652a.75.75 0 0 0-1.06 1.06l2.652 2.652Z" />
  </svg>
);

export const QueueListIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm14.25 1.5a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 0 0 1.5h10.5Zm0 3a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 0 0 1.5h10.5Z" clipRule="evenodd" />
    <path d="M3 12.75a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V12.75Zm14.25 1.5a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 0 0 1.5h10.5Zm0 3a.75.75 0 0 0 0-1.5H6.75a.75.75 0 0 0 0 1.5h10.5Z" />
  </svg>
);

export const ShuffleIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M11.998 3.012a.75.75 0 0 1 .75.75v1.5a1.5 1.5 0 0 0 1.5 1.5h1.5a.75.75 0 0 1 0 1.5h-1.5a1.5 1.5 0 0 0-1.5 1.5v1.5a.75.75 0 0 1-1.5 0v-1.5a1.5 1.5 0 0 0-1.5-1.5h-1.5a.75.75 0 0 1 0-1.5h1.5a1.5 1.5 0 0 0 1.5-1.5v-1.5a.75.75 0 0 1 .75-.75Zm-3.474 6.711a.75.75 0 0 1 .016 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06l4.25-4.25a.75.75 0 0 1 1.044 0Zm-2.108 5.325a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06ZM17.998 9.723a.75.75 0 0 1 .75.75v1.5a1.5 1.5 0 0 0 1.5 1.5h1.5a.75.75 0 0 1 0 1.5h-1.5a1.5 1.5 0 0 0-1.5 1.5v1.5a.75.75 0 0 1-1.5 0v-1.5a1.5 1.5 0 0 0-1.5-1.5h-1.5a.75.75 0 0 1 0-1.5h1.5a1.5 1.5 0 0 0 1.5-1.5v-1.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
    <path d="M4.533 4.533a.75.75 0 0 1 1.06 0l13.834 13.834a.75.75 0 0 1-1.06 1.06L4.533 5.594a.75.75 0 0 1 0-1.06Z" />
  </svg>
);

export const RepeatIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M15.337 2.063a.75.75 0 0 1 .593.158l4.5 3.75a.75.75 0 0 1-1.18 1.414L16.5 5.518v1.732a4.5 4.5 0 0 1-4.5 4.5h-2.25a.75.75 0 0 1 0-1.5h2.25a3 3 0 0 0 3-3V5.518l-2.75-2.29a.75.75 0 0 1 .587-1.165Z" clipRule="evenodd" />
    <path fillRule="evenodd" d="M8.663 21.937a.75.75 0 0 1-.593-.158l-4.5-3.75a.75.75 0 1 1 1.18-1.414l2.75 2.29v-1.732a4.5 4.5 0 0 1 4.5-4.5h2.25a.75.75 0 0 1 0 1.5h-2.25a3 3 0 0 0-3 3v1.732l2.75 2.29a.75.75 0 0 1-.587 1.165Z" clipRule="evenodd" />
  </svg>
);

export const RepeatOneIcon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M15.337 2.063a.75.75 0 0 1 .593.158l4.5 3.75a.75.75 0 0 1-1.18 1.414L16.5 5.518v1.732a4.5 4.5 0 0 1-4.5 4.5h-2.25a.75.75 0 0 1 0-1.5h2.25a3 3 0 0 0 3-3V5.518l-2.75-2.29a.75.75 0 0 1 .587-1.165Z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M8.663 21.937a.75.75 0 0 1-.593-.158l-4.5-3.75a.75.75 0 1 1 1.18-1.414l2.75 2.29v-1.732a4.5 4.5 0 0 1 4.5-4.5h2.25a.75.75 0 0 1 0 1.5h-2.25a3 3 0 0 0-3 3v1.732l2.75 2.29a.75.75 0 0 1-.587 1.165Z" clipRule="evenodd" />
      <path d="M12.375 10.183a.75.75 0 0 0-1.06-.217l-1.875 1.125a.75.75 0 0 0 0 1.318l1.875 1.125a.75.75 0 0 0 1.06-.217V10.183Z" />
    </svg>
);

export const Bars2Icon: React.FC<{className?: string}> = ({className="w-6 h-6"}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
    </svg>
);