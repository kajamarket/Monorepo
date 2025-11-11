import { FunctionDeclaration, Type } from '@google/genai';

/**
 * Defines the schema for the 'setAlarm' function that the Gemini model can call.
 * This allows the AI to understand what arguments are needed to set an alarm.
 */
export const setAlarmFunctionDeclaration: FunctionDeclaration = {
  name: 'setAlarm',
  description: 'Sets a future alarm or timer with a specific label. The time can be relative (e.g., "in 5 minutes") or absolute (e.g., "at 8am").',
  parameters: {
    type: Type.OBJECT,
    properties: {
      isoTime: {
        type: Type.STRING,
        description: 'The alarm time in ISO 8601 format (e.g., 2024-10-28T07:00:00.000Z). The model should calculate this from the user\'s request.',
      },
      label: {
        type: Type.STRING,
        description: 'A short description for what the alarm is for (e.g., "Wake up for meeting").',
      },
    },
    required: ['isoTime', 'label'],
  },
};

export const startTimerFunctionDeclaration: FunctionDeclaration = {
    name: 'startTimer',
    description: 'Starts a countdown timer for a specified duration.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            durationInSeconds: {
                type: Type.NUMBER,
                description: 'The duration of the timer in seconds. The model must convert minutes/hours into seconds.',
            },
            label: {
                type: Type.STRING,
                description: 'A short description for what the timer is for (e.g., "Pizza in oven").',
            },
        },
        required: ['durationInSeconds', 'label'],
    },
};

export const createNoteFunctionDeclaration: FunctionDeclaration = {
    name: 'createNote',
    description: 'Creates a new text note and saves it for the user.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            noteContent: {
                type: Type.STRING,
                description: 'The content of the note to be saved.',
            },
        },
        required: ['noteContent'],
    },
};

export const generateCalendarLinkFunctionDeclaration: FunctionDeclaration = {
    name: 'generateCalendarLink',
    description: 'Generates a Google Calendar link for creating a new event.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            title: {
                type: Type.STRING,
                description: 'The title of the calendar event.',
            },
            startTimeIso: {
                type: Type.STRING,
                description: 'The start time of the event in ISO 8601 format.',
            },
            endTimeIso: {
                type: Type.STRING,
                description: 'Optional. The end time of the event in ISO 8601 format.',
            },
            description: {
                type: Type.STRING,
                description: 'Optional. A description or notes for the event.',
            },
        },
        required: ['title', 'startTimeIso'],
    },
};

export const copyToClipboardFunctionDeclaration: FunctionDeclaration = {
    name: 'copyToClipboard',
    description: 'Copies a given text string to the user\'s clipboard.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            text: {
                type: Type.STRING,
                description: 'The text content to be copied.',
            },
        },
        required: ['text'],
    },
};

export const performCalculationFunctionDeclaration: FunctionDeclaration = {
    name: 'performCalculation',
    description: 'Performs a basic arithmetic calculation (+, -, *, /).',
    parameters: {
        type: Type.OBJECT,
        properties: {
            operand1: { type: Type.NUMBER },
            operand2: { type: Type.NUMBER },
            operator: {
                type: Type.STRING,
                description: "The arithmetic operator, one of '+', '-', '*', '/'.",
            },
        },
        required: ['operand1', 'operand2', 'operator'],
    },
};

export const openUrlInNewTabFunctionDeclaration: FunctionDeclaration = {
    name: 'openUrlInNewTab',
    description: 'Opens a given URL in a new browser tab.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            url: {
                type: Type.STRING,
                description: 'The full URL to open.',
            },
        },
        required: ['url'],
    },
};

export const playMusicFunctionDeclaration: FunctionDeclaration = {
    name: 'playMusic',
    description: 'Plays or resumes the current audio track in the music player.',
    parameters: { type: Type.OBJECT, properties: {} },
};

export const pauseMusicFunctionDeclaration: FunctionDeclaration = {
    name: 'pauseMusic',
    description: 'Pauses the current audio track in the music player.',
    parameters: { type: Type.OBJECT, properties: {} },
};

export const nextTrackFunctionDeclaration: FunctionDeclaration = {
    name: 'nextTrack',
    description: 'Skips to the next track in the music player playlist.',
    parameters: { type: Type.OBJECT, properties: {} },
};

export const previousTrackFunctionDeclaration: FunctionDeclaration = {
    name: 'previousTrack',
    description: 'Goes back to the previous track in the music player playlist.',
    parameters: { type: Type.OBJECT, properties: {} },
};

export const toggleShuffleFunctionDeclaration: FunctionDeclaration = {
    name: 'toggleShuffle',
    description: 'Toggles shuffle mode on or off for the music player playlist.',
    parameters: { type: Type.OBJECT, properties: {} },
};

export const setRepeatFunctionDeclaration: FunctionDeclaration = {
    name: 'setRepeat',
    description: "Sets the repeat mode for the music player. For example, 'repeat this song' or 'repeat the playlist'.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            mode: {
                type: Type.STRING,
                description: "The repeat mode to set. Can be 'one' (for the current track), 'all' (for the entire playlist), or 'none' (to turn off repeat).",
            },
        },
        required: ['mode'],
    },
};


// Collection of all available tools for the Gemini model.
export const availableTools = [
    setAlarmFunctionDeclaration,
    startTimerFunctionDeclaration,
    createNoteFunctionDeclaration,
    generateCalendarLinkFunctionDeclaration,
    copyToClipboardFunctionDeclaration,
    performCalculationFunctionDeclaration,
    openUrlInNewTabFunctionDeclaration,
    playMusicFunctionDeclaration,
    pauseMusicFunctionDeclaration,
    nextTrackFunctionDeclaration,
    previousTrackFunctionDeclaration,
    toggleShuffleFunctionDeclaration,
    setRepeatFunctionDeclaration,
];