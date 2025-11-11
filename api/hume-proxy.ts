import { TranscriptEntry } from '../types';

export const runtime = 'edge';

// Reads the client's audio stream, which now sends newline-delimited JSON objects.
async function* readClientStream(request: Request): AsyncGenerator<any> {
    const reader = request.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        
        const parts = buffer.split('\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
            if (part) {
                try {
                    yield JSON.parse(part);
                } catch (e) {
                    console.warn('Failed to parse client stream chunk:', part);
                }
            }
        }
    }
}

export async function POST(request: Request) {
    const { HUME_API_KEY, HUME_CLIENT_SECRET } = process.env;

    if (!HUME_API_KEY || !HUME_CLIENT_SECRET) {
        return new Response(JSON.stringify({ type: 'error', error: 'Server configuration error' }), { status: 500 });
    }

    const url = new URL(request.url);
    const configParam = url.searchParams.get('config');
    if (!configParam) {
        return new Response('Missing config', { status: 400 });
    }
    const { initialTranscript } = JSON.parse(configParam) as {
        initialTranscript: TranscriptEntry[]
    };

    const boundary = `----${crypto.randomUUID()}`;
    const responseStream = new TransformStream();
    const writer = responseStream.writable.getWriter();
    const encoder = new TextEncoder();
    
    const sendEventToClient = (data: object) => {
        try {
            writer.write(encoder.encode(JSON.stringify(data) + '\n'));
        } catch (e) {
            console.warn("Could not write to client stream, it's likely closed.", e);
        }
    };
    
    try {
        // Use fetch to upgrade the connection to a WebSocket
        const humeRes = await fetch('https://api.hume.ai/v0/evi/chat?remap_fields=true', {
            method: 'POST',
            headers: {
                'X-Hume-Api-Key': HUME_API_KEY,
                'X-Hume-Client-Secret': HUME_CLIENT_SECRET,
                'Content-Type': `multipart/mixed; boundary=${boundary}`,
            },
            body: createRequestBodyStream(request, boundary, initialTranscript),
            // @ts-ignore
            duplex: 'half',
        });

        if (!humeRes.ok || !humeRes.body) {
             const errorBody = await humeRes.text();
             throw new Error(`Hume API Error: ${humeRes.status} ${humeRes.statusText} - ${errorBody}`);
        }

        // Pipe Hume's response back to our client
        const reader = humeRes.body.getReader();
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            writer.write(value);
        }

    } catch (e: any) {
        console.error('Hume proxy error:', e);
        sendEventToClient({ type: 'error', error: e.message || 'Unknown proxy error' });
    } finally {
        writer.close();
    }

    return new Response(responseStream.readable, {
        headers: {
            'Content-Type': 'application/json',
            'Connection': 'keep-alive',
            'Cache-Control': 'no-cache',
        },
    });
}

// This function creates the multipart/mixed request body needed by Hume EVI as a ReadableStream.
function createRequestBodyStream(
    clientRequest: Request,
    boundary: string,
    initialTranscript: TranscriptEntry[]
): ReadableStream<Uint8Array> {
    return new ReadableStream({
        async start(controller) {
            const encoder = new TextEncoder();
            const startBoundary = `--${boundary}\r\n`;
            const endBoundary = `\r\n--${boundary}--\r\n`;

            // 1. Send initial session configuration
            const context = initialTranscript.length > 0
                ? initialTranscript.map(t => `${t.speaker === 'user' ? 'User' : 'Assistant'}: ${t.text}`).join('\n')
                : "No previous context.";
            
            const sessionPayload = {
                type: 'session_config',
                context: {
                    type: 'text',
                    text: context,
                },
            };
            controller.enqueue(encoder.encode(startBoundary));
            controller.enqueue(encoder.encode('Content-Type: application/json\r\n\r\n'));
            controller.enqueue(encoder.encode(JSON.stringify(sessionPayload)));
            controller.enqueue(encoder.encode('\r\n'));

            // 2. Stream audio input from the client
            const clientAudioStream = readClientStream(clientRequest);
            for await (const audioChunk of clientAudioStream) {
                const audioPayload = {
                    type: 'audio_input',
                    data: audioChunk.data,
                };
                controller.enqueue(encoder.encode(startBoundary));
                controller.enqueue(encoder.encode('Content-Type: application/json\r\n\r\n'));
                controller.enqueue(encoder.encode(JSON.stringify(audioPayload)));
                controller.enqueue(encoder.encode('\r\n'));
            }

            // 3. Send the final boundary
            controller.enqueue(encoder.encode(endBoundary));
            controller.close();
        }
    });
}