import { Track } from '../types';

// Helper function to parse track info from a URL string
const parseTrackInfo = (url: string, source: 'fma' | 'internet-archive'): Partial<Track> => {
    try {
        const decodedUrl = decodeURIComponent(url);
        const fileName = decodedUrl.substring(decodedUrl.lastIndexOf('/') + 1).replace('.mp3', '');
        if (source === 'fma') {
            const parts = fileName.split(' - ');
            if (parts.length >= 2) {
                const artist = parts[0].replace(/_/g, ' ');
                const name = parts.slice(1)
                    .filter(part => !/^\d+$/.test(part.replace(/_/g, '')))
                    .join(' - ')
                    .replace(/_/g, ' ')
                    .trim();
                return { name, artist };
            }
        }
        if (source === 'internet-archive') {
            // IA urls are less consistent, so we have a few patterns
            // Pattern 1: Artist-TrackTitle
            const parts = fileName.split('-');
             if (parts.length >= 2) {
                // Heuristic to separate artist from title based on camelCase
                const artist = parts[0].replace(/([A-Z])/g, ' $1').trim();
                const name = parts.slice(1).join(' ').replace(/([A-Z])/g, ' $1').trim();
                return { name, artist };
            }
            // Pattern 2: Title only
            return { name: fileName.replace(/_/g, ' '), artist: 'Internet Archive' };
        }
        // Fallback for URLs that don't match the pattern
        return { name: fileName.replace(/_/g, ' '), artist: source === 'fma' ? 'FMA Artist' : 'Internet Archive' };
    } catch (e) {
        return { name: 'Unknown Track', artist: 'Unknown Artist' };
    }
};


const trackUrls = [
    // --- Free Music Archive (FMA) ---
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Kevin_MacLeod/Jazz_Sampler/Kevin_MacLeod_-_11_-_Autumn_Day.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Creative_Commons/Scott_Holmes/Inspiring_and_Upbeat_Music/Scott_Holmes_-_Stomps_and_Claps.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Creative_Commons/Scott_Holmes/Corporate__Motivational_Music/Scott_Holmes_-_Happy_Whistling_Ukulele.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/WFMU/Ketsa/No_Way_Out/Ketsa_-_04_-_No_Way_Out.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Josh_Woodward/The_Simple_Life_-_CD_Version/Josh_Woodward_-_01_-_I_Want_To_Destroy_Something_Beautiful.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Music_for_Video/Podington_Bear/Bon_Voyage/Podington_Bear_-_Starling.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/WFMU/Ketsa/Metaphor/Ketsa_-_Enlightenment.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Creative_Commons/Serge_Quadrado/Cinematic_Background_Music/Serge_Quadrado_-_Emotional_Piano.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/short-and-sweet/Jahzzar/Home/Jahzzar_-_Please_Listen_Carefully.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Doctor_Turtle/The_Double-Down_Two-Step/Doctor_Turtle_-_01_-_Octopussy.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Blue_Dot_Sessions/RadioPink/Blue_Dot_Sessions_-_The_Envelope.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Kai_Engel/Idea/Kai_Engel_-_05_-_Floret.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Komiku/Poupis_incredible_adventures/Komiku_-_02_-_Townsfolk.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Creative_Commons/Scott_Holmes/Happy_Music/Scott_Holmes_-_Upbeat_Party.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Blue_Dot_Sessions/Clockmaker/Blue_Dot_Sessions_-_Lupi.mp3",
    "https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Loyalty_Freak_Music/SOME_STUFF/Loyalty_Freak_Music_-_01_-_Whatever.mp3",
    // --- Internet Archive (Public Domain / CC) ---
    "https://archive.org/download/bluesclassic/BessieSmith-DownHeartedBlues.mp3",
    "https://archive.org/download/78_auld_lang_syne_glen-gray-and-the-casa-loma-orchestra_gbia0002546a/Auld%20Lang%20Syne.mp3",
    "https://archive.org/download/jazz_classics/ArtTatum-TigerRag.mp3",
    "https://archive.org/download/LouisArmstrong-WhatAWonderfulWorld/LouisArmstrong-WhatAWonderfulWorld.mp3",
    "https://archive.org/download/old_gospel_songs_01/MahaliaJackson-HowIGotOver.mp3",
    "https://archive.org/download/mozart_40th_symphony/Mozart_-_Symphony_No_40_in_G_Minor.mp3",
    "https://archive.org/download/Beethoven_Symphony_5/Beethoven_-_Symphony_No_5_in_C_Minor.mp3",
    "https://archive.org/download/bach_air_on_g_string/Bach_-_Air_on_the_G_String.mp3",
    "https://archive.org/download/GeorgeGershwin-RhapsodyInBlue/Gershwin_-_Rhapsody_in_Blue.mp3",
    "https://archive.org/download/elvis-presley-peace-in-the-valley_202110/ElvisPresley-PeaceInTheValley.mp3",
    "https://archive.org/download/john_coltrane_my_favorite_things/JohnColtrane-MyFavoriteThings.mp3",
    "https://archive.org/download/billie_holiday_god_bless_the_child/BillieHoliday-GodBlessTheChild.mp3",
    "https://archive.org/download/DukeEllington-TakeTheATrain/DukeEllington-TakeTheATrain.mp3",
    "https://archive.org/download/AndraCrouchTheBloodWillNeverLoseItsPower/AndraeCrouch-TheBloodWillNeverLoseItsPower.mp3"
];

export const defaultPlaylist: Track[] = trackUrls.map((url, index) => {
    const isFma = url.includes('freemusicarchive.org');
    const source: 'fma' | 'internet-archive' = isFma ? 'fma' : 'internet-archive';
    const parsedInfo = parseTrackInfo(url, source);
    
    return {
        id: `default-${index}-${source}`,
        url: url,
        source: source,
        name: parsedInfo.name || 'Unknown Track',
        artist: parsedInfo.artist || 'Unknown Artist',
        sourceUrl: url,
    };
});
