import { type Track } from '../types';

export const runtime = 'edge';

// A simple HTML entity decoder
const decodeEntities = (encodedString: string) => {
    const translate_re = /&(nbsp|amp|quot|lt|gt|#039;);/g;
    const translate: Record<string, string> = {
        "nbsp": " ",
        "amp" : "&",
        "quot": "\"",
        "lt"  : "<",
        "gt"  : ">",
        "#039;": "'"
    };
    return encodedString.replace(translate_re, (match, entity) => translate[entity] || match);
};

const BROWSER_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';


async function searchInternetArchive(query: string): Promise<Track[]> {
    try {
        const searchUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}+AND+mediatype:(audio)&fl[]=identifier,title,creator&rows=15&page=1&output=json`;
        const response = await fetch(searchUrl, {
            headers: { 'User-Agent': BROWSER_USER_AGENT }
        });
        if (!response.ok) return [];

        const data = await response.json();
        const items = data.response.docs;

        const trackPromises = items.map(async (item: any) => {
            const identifier = item.identifier;
            if (!identifier) return null;

            const metadataUrl = `https://archive.org/metadata/${identifier}`;
            const metaResponse = await fetch(metadataUrl, { headers: { 'User-Agent': BROWSER_USER_AGENT }});
            if (!metaResponse.ok) return null;

            const metaData = await metaResponse.json();
            const mp3Files = metaData.files?.filter((f: any) => f.format?.includes('MP3') && f.name.endsWith('.mp3'));
            
            if (!mp3Files || mp3Files.length === 0) return null;
            
            const file = mp3Files[0]; // Take the first MP3 for simplicity
            const trackTitle = decodeEntities(file.title || metaData.metadata?.title || item.title || identifier);
            
            return {
                id: `ia-${identifier}-${encodeURIComponent(file.name)}`,
                name: trackTitle,
                artist: decodeEntities(file.creator || metaData.metadata?.creator || item.creator || 'Internet Archive'),
                source: 'internet-archive',
                url: `https://archive.org/download/${identifier}/${encodeURIComponent(file.name)}`,
                sourceUrl: `https://archive.org/details/${identifier}`
            } as Track;
        });

        const tracks = (await Promise.all(trackPromises)).filter((t): t is Track => t !== null);
        return tracks;

    } catch (error) {
        console.error("Internet Archive Search Error:", error);
        return [];
    }
}

async function searchFMA(query: string): Promise<Track[]> {
    try {
        const searchUrl = `https://freemusicarchive.org/search?adv=1&music-filter-query=${encodeURIComponent(query)}`;
        const response = await fetch(searchUrl, {
             headers: { 'User-Agent': BROWSER_USER_AGENT }
        });
        if (!response.ok) return [];

        const html = await response.text();
        const tracks: Track[] = [];

        const trackBlockRegex = /<div class="track-item" data-track-id="(\d+?)">([\s\S]+?)<\/div>/g;
        let match;
        while ((match = trackBlockRegex.exec(html)) !== null) {
            const trackId = match[1];
            const blockHtml = match[2];

            const titleRegex = /<a href="\/music\/.+?" class="track-title">([\s\S]+?)<\/a>/;
            const artistRegex = /<a href="\/artist\/.+?">([\s\S]+?)<\/a>/;
            const downloadUrlRegex = /<a class="icn-arrow".+?href="(.+?)"/
            const trackUrlRegex = /<a href="(\/music\/.+?)" class="track-title">/;


            const titleMatch = blockHtml.match(titleRegex);
            const artistMatch = blockHtml.match(artistRegex);
            const downloadMatch = blockHtml.match(downloadUrlRegex);
            const trackUrlMatch = blockHtml.match(trackUrlRegex);
            
            if (titleMatch && downloadMatch) {
                tracks.push({
                    id: `fma-${trackId}`,
                    name: decodeEntities(titleMatch[1].trim()),
                    artist: artistMatch ? decodeEntities(artistMatch[1].trim()) : 'Unknown Artist',
                    source: 'fma',
                    url: downloadMatch[1],
                    sourceUrl: trackUrlMatch ? `https://freemusicarchive.org${trackUrlMatch[1]}` : 'https://freemusicarchive.org'
                });
            }
        }
        return tracks.slice(0, 25);
    } catch (error) {
        console.error("FMA Search Error:", error);
        return [];
    }
}


export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const query = url.searchParams.get('q');

    if (!query) {
      return new Response(JSON.stringify({ error: 'Missing search query' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const [iaResults, fmaResults] = await Promise.all([
        searchInternetArchive(query),
        searchFMA(query)
    ]);

    const combinedResults = [...iaResults, ...fmaResults];

    return new Response(JSON.stringify(combinedResults), {
      status: 200,
      headers: { 
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=3600, stale-while-revalidate' // Cache results for 1 hour
      },
    });

  } catch (error) {
    console.error('Error in search proxy:', error);
    return new Response(JSON.stringify({ error: 'Failed to search for music' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
