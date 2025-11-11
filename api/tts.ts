import { GoogleGenAI, Modality } from '@google/genai';
import { Voice } from '../types';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { text, voice } = await req.json() as { text: string; voice: Voice };

    if (!text || !voice) {
      return new Response(JSON.stringify({ error: 'Missing text or voice' }), { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (base64Audio) {
      return new Response(JSON.stringify({ audio: base64Audio }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ error: 'Failed to generate audio' }), { status: 500 });
    }
  } catch (error) {
    console.error('TTS proxy error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}
