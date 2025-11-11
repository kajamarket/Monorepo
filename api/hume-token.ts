
export const runtime = 'edge';

export async function POST(req: Request) {
  const { HUME_API_KEY, HUME_CLIENT_SECRET } = process.env;

  if (!HUME_API_KEY || !HUME_CLIENT_SECRET) {
    console.error('Hume API key or client secret not set in environment variables.');
    return new Response(JSON.stringify({ error: 'Server configuration error. Please contact support.' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const response = await fetch('https://api.hume.ai/v0/voice/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${HUME_API_KEY}`,
      },
      body: JSON.stringify({ client_secret: HUME_CLIENT_SECRET }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Failed to fetch Hume access token:', response.status, errorBody);
      return new Response(JSON.stringify({ error: 'Failed to authenticate with Hume AI.' }), { 
        status: response.status,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { access_token } = await response.json();
    return new Response(JSON.stringify({ accessToken: access_token }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching Hume access token:', error);
    return new Response(JSON.stringify({ error: 'Internal server error.' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
