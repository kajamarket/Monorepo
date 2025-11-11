import { GoogleGenAI } from '@google/genai';

// IMPORTANT! Set the runtime to edge for Vercel
export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { base64Data, mimeType } = await req.json();

    if (!base64Data || !mimeType) {
      return new Response(JSON.stringify({ error: 'Missing file data or mime type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Data } },
          { text: 'Analyze the contents of this file and provide a summary or description.' }
        ]
      },
      config: {
        systemInstruction: `Analyze the provided file and summarize or describe its contents. Follow safety policies strictly. Do not process harmful, illegal, or adult content. If the file contains such content, respond with: "I’m sorry — I can’t analyze this content due to safety policies."`
      }
    });
    
    // Create a TransformStream to pipe the model's output to the client
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        for await (const chunk of responseStream) {
          const text = chunk.text;
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });

  } catch (error) {
    console.error('Error in file analysis proxy:', error);
    return new Response(JSON.stringify({ error: 'Failed to analyze file' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
