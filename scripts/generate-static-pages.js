import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';
import { SEO_PAGES_DATA } from '../constants/seoPagesData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DAYS_TO_FETCH = 3; // Generate pages for matches in the next 3 days
const OUTPUT_DIR = path.resolve(__dirname, '../dist');
const INDEX_HTML_PATH = path.join(OUTPUT_DIR, 'index.html');
const SITEMAP_PATH = path.join(OUTPUT_DIR, 'sitemap.xml');
const BASE_URL = 'https://sportlive.win';

// Static Routes to include in Sitemap (from existing sitemap)
const STATIC_ROUTES = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/leagues', changefreq: 'weekly', priority: '0.8' },
    { loc: '/schedule', changefreq: 'daily', priority: '0.9' },
    { loc: '/player-compare', changefreq: 'daily', priority: '0.8' },
    { loc: '/fixture-difficulty', changefreq: 'daily', priority: '0.8' },
    { loc: '/news', changefreq: 'daily', priority: '0.7' },
    { loc: '/sitemap', changefreq: 'weekly', priority: '0.5' },
    { loc: '/tennis', changefreq: 'daily', priority: '0.9' },
    { loc: '/copa-del-rey-scores', changefreq: 'daily', priority: '0.9' },
    { loc: '/coppa-italia-results', changefreq: 'daily', priority: '0.9' },
    { loc: '/fa-cup-fixtures', changefreq: 'daily', priority: '0.9' },
    { loc: '/nfl-fantasy', changefreq: 'daily', priority: '0.9' },
    { loc: '/fantasy-premier-league', changefreq: 'daily', priority: '0.9' },
    { loc: '/nba-all-star-2026', changefreq: 'weekly', priority: '0.8' },
    { loc: '/game-tools/fantasy-nba', changefreq: 'weekly', priority: '0.8' },
    { loc: '/game-tools/fantasy-nfl', changefreq: 'weekly', priority: '0.8' },
    { loc: '/standings/nba', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/nfl', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/eng.1', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/esp.1', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/ita.1', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/ger.1', changefreq: 'daily', priority: '0.8' },
    { loc: '/standings/fra.1', changefreq: 'daily', priority: '0.8' },
    { loc: '/nba-live-scores', changefreq: 'daily', priority: '0.9' },
    { loc: '/nfl-scores', changefreq: 'daily', priority: '0.9' },
    { loc: '/champions-league-results', changefreq: 'daily', priority: '0.9' },
    { loc: '/premier-league-fixtures', changefreq: 'daily', priority: '0.9' },
    { loc: '/la-liga-standings', changefreq: 'daily', priority: '0.9' },
    { loc: '/bundesliga-scores', changefreq: 'daily', priority: '0.9' },
    { loc: '/ligue-1-match-stats', changefreq: 'daily', priority: '0.9' },
    { loc: '/serie-a-live-football', changefreq: 'daily', priority: '0.9' },
    { loc: '/game-tools', changefreq: 'weekly', priority: '0.8' },
    { loc: '/game-tools/fantasy-premier-league', changefreq: 'weekly', priority: '0.8' },
    { loc: '/game-tools/fantasy-premier-league/comparison', changefreq: 'daily', priority: '0.8' },
    { loc: '/game-tools/fantasy-premier-league/standings', changefreq: 'daily', priority: '0.8' },
    { loc: '/game-tools/fantasy-premier-league/differential', changefreq: 'daily', priority: '0.8' },
    { loc: '/nba-fantasy', changefreq: 'daily', priority: '0.9' },
    { loc: '/world-cup-2026', changefreq: 'daily', priority: '1.0' },
    { loc: '/match/nfl/seahawks-vs-patriots-super-bowl-lx-2026', changefreq: 'daily', priority: '1.0' }
];

// Generate Schedule Pages for the next 14 days
const today = new Date();
for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    STATIC_ROUTES.push({ 
        loc: `/schedule?date=${dateStr}`, 
        changefreq: 'daily', 
        priority: '0.8' 
    });
}

// Keywords Data (will be populated dynamically)
let KEYWORD_DATA = [];

const NBA_TEAMS_URL = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams';
const NFL_TEAMS_URL = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams';

const fetchNBAKeywords = async () => {
    try {
        console.log('Fetching NBA teams data for keywords...');
        const data = await fetchJson(NBA_TEAMS_URL);
        const teams = data.sports[0].leagues[0].teams.map(t => t.team);
        
        KEYWORD_DATA = teams.map(team => {
            const name = team.name.toLowerCase(); // e.g., lakers
            const displayName = team.displayName.toLowerCase(); // e.g., los angeles lakers
            const shortName = team.shortDisplayName.toLowerCase(); // e.g., lakers

            // Generate variations
            const keywords = [
                `how to watch ${displayName} game tonight`,
                `where to watch ${displayName}`,
                `what channel is the ${name} game on`,
                `${displayName} live score`,
                `${displayName} vs`,
                `watch ${name} online free`,
                `${name} schedule 2025`,
                `live stream ${displayName}`
            ];

            return { team: shortName, keywords };
        });
        console.log(`Loaded keywords for ${KEYWORD_DATA.length} NBA teams.`);
    } catch (error) {
        console.error('Failed to fetch NBA keywords:', error);
        // Fallback to empty or minimal list if fetch fails
    }
};

const fetchNFLKeywords = async () => {
    try {
        console.log('Fetching NFL teams data for keywords...');
        const data = await fetchJson(NFL_TEAMS_URL);
        const teams = data.sports[0].leagues[0].teams.map(t => t.team);
        
        const nflKeywords = teams.map(team => {
            const name = team.name.toLowerCase(); 
            const displayName = team.displayName.toLowerCase();
            const shortName = team.shortDisplayName.toLowerCase();

            const keywords = [
                `how to watch ${displayName} game`,
                `where to watch ${displayName}`,
                `what channel is the ${name} game on`,
                `${displayName} live score`,
                `${displayName} vs`,
                `watch ${name} online free`,
                `${name} schedule 2025`,
                `live stream ${displayName}`,
                `nfl scores ${name}`
            ];

            return { team: shortName, keywords };
        });
        
        KEYWORD_DATA = [...KEYWORD_DATA, ...nflKeywords];
        console.log(`Loaded keywords for ${nflKeywords.length} NFL teams.`);
    } catch (error) {
        console.error('Failed to fetch NFL keywords:', error);
    }
};


const GENERAL_KEYWORDS = [
    'when is the nba season',
    'what time is nba game tonight',
    'where to watch playoffs',
    'where can i stream nba games for free',
    'who won the basketball game last night nba'
];

// Helper to fetch data
const fetchJson = (url) => {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', reject);
    });
};

// Leagues to process (match pages)
const LEAGUES = ['nba', 'nfl', 'eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1', 'uefa.champions', 'eng.fa', 'esp.copa_del_rey', 'ita.coppa_italia'];

// Date formatting
const formatDate = (date) => {
    return date.toISOString().split('T')[0].replace(/-/g, '');
};

const ensureDirectoryExistence = (filePath) => {
    const dirname = path.dirname(filePath);
    if (fs.existsSync(dirname)) {
        return true;
    }
    ensureDirectoryExistence(dirname);
    fs.mkdirSync(dirname);
};

const getKeywordsForTeam = (teamName) => {
    const lowerName = teamName.toLowerCase();
    const specific = KEYWORD_DATA.filter(k => lowerName.includes(k.team)).flatMap(k => k.keywords);
    return [...new Set([...specific, ...GENERAL_KEYWORDS])]; // Unique
};

const generateSitemap = (matchUrls) => {
    const today = new Date().toISOString().split('T')[0];
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    // Add Static Routes
    STATIC_ROUTES.forEach(route => {
        xml += '  <url>\n';
        xml += `    <loc>${BASE_URL}${route.loc}</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += `    <changefreq>${route.changefreq}</changefreq>\n`;
        xml += `    <priority>${route.priority}</priority>\n`;
        xml += '  </url>\n';
    });

    // Add Match and SEO Routes
    matchUrls.forEach(urlItem => {
        const loc = typeof urlItem === 'string' ? urlItem : urlItem.loc;
        const priority = typeof urlItem === 'string' ? '0.7' : (urlItem.priority || '0.7');
        const changefreq = typeof urlItem === 'string' ? 'daily' : (urlItem.changefreq || 'daily');

        xml += '  <url>\n';
        xml += `    <loc>${BASE_URL}${loc}</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += `    <changefreq>${changefreq}</changefreq>\n`;
        xml += `    <priority>${priority}</priority>\n`;
        xml += '  </url>\n';
    });

    xml += '</urlset>';
    
    fs.writeFileSync(SITEMAP_PATH, xml);
    console.log(`Sitemap generated at ${SITEMAP_PATH} with ${STATIC_ROUTES.length + matchUrls.length} URLs.`);
};

// ---------------------------------------------------------------------------
// GEO: static /world-cup-2026 page so AI crawlers (which do not execute JS)
// can read real standings, match results and FAQ. The SPA bundle stays intact
// and replaces this content on load for regular users (createRoot, not hydrate).
// ---------------------------------------------------------------------------
const WC_STANDINGS_URL = 'https://site.api.espn.com/apis/v2/sports/soccer/fifa.world/standings';
const WC_SCOREBOARD_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard?dates=2026&limit=200';

const WC_META = {
    title: 'FIFA World Cup 2026 Standings, Results & Schedule - All 12 Groups',
    description: 'Complete FIFA World Cup 2026 coverage: standings for all 12 groups, every match result and score, knockout bracket and full schedule from the 48-team tournament.',
    keywords: 'World Cup 2026, FIFA World Cup 2026, World Cup standings, World Cup groups, World Cup results, World Cup scores, World Cup 2026 schedule, group stage standings, knockout bracket, 48 teams, Canada Mexico USA'
};

// Keep in sync with FAQ_ITEMS in components/WorldCupPage.tsx
const WC_FAQ = [
    {
        question: 'How many teams are in the 2026 World Cup?',
        answer: 'The FIFA World Cup 2026 features 48 teams — expanded from 32 — divided into 12 groups of four. A total of 104 matches will be played across Canada, Mexico and the United States.'
    },
    {
        question: 'When and where is the 2026 World Cup?',
        answer: 'The tournament runs from June 11 to July 19, 2026, hosted by 16 cities in three countries: Canada, Mexico and the United States. The opening match is at Estadio Azteca in Mexico City on June 11, and the final is at MetLife Stadium in New York/New Jersey on July 19, 2026.'
    },
    {
        question: 'How does the 2026 World Cup knockout qualification work?',
        answer: 'The top two teams from each of the 12 groups advance automatically to the Round of 32, joined by the eight best third-placed teams. From there the tournament is a single-elimination knockout bracket through the Round of 16, quarterfinals, semifinals and final.'
    },
    {
        question: 'How many matches does each host country stage?',
        answer: 'The United States hosts 78 matches, including every match from the quarterfinals onward. Canada and Mexico each host 13 matches. The final will be played at MetLife Stadium in the New York/New Jersey area.'
    },
    {
        question: 'Where can I see live World Cup 2026 standings and results?',
        answer: 'This page shows live group standings for all 12 groups and the results and schedule of all 104 matches, with data refreshed from ESPN. Bookmark sportlive.win/world-cup-2026 for up-to-date tables, scores and the knockout bracket.'
    }
];

// Fallback draw used when the ESPN standings API is unavailable at build time
// Keep in sync with GROUPS in components/WorldCupPage.tsx
const WC_GROUPS_FALLBACK = [
    { name: 'Group A', teams: ['Mexico', 'South Africa', 'South Korea', 'European Playoff D'] },
    { name: 'Group B', teams: ['Canada', 'European Playoff A', 'Qatar', 'Switzerland'] },
    { name: 'Group C', teams: ['Brazil', 'Morocco', 'Haiti', 'Scotland'] },
    { name: 'Group D', teams: ['United States', 'Paraguay', 'Australia', 'European Playoff C'] },
    { name: 'Group E', teams: ['Germany', 'Curaçao', 'Ivory Coast', 'Ecuador'] },
    { name: 'Group F', teams: ['Netherlands', 'Japan', 'European Playoff B', 'Tunisia'] },
    { name: 'Group G', teams: ['Belgium', 'Egypt', 'Iran', 'New Zealand'] },
    { name: 'Group H', teams: ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay'] },
    { name: 'Group I', teams: ['France', 'Senegal', 'FIFA Playoff 2', 'Norway'] },
    { name: 'Group J', teams: ['Argentina', 'Algeria', 'Austria', 'Jordan'] },
    { name: 'Group K', teams: ['Portugal', 'FIFA Playoff 1', 'Uzbekistan', 'Colombia'] },
    { name: 'Group L', teams: ['England', 'Croatia', 'Ghana', 'Panama'] }
];

const escapeHtml = (text) => String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Site-wide GEO helpers: every major route gets a static HTML snapshot with
// real data + structured data so AI crawlers (no JS) can read the whole site.
// ---------------------------------------------------------------------------
const LEAGUE_NAMES = {
    'nba': 'NBA',
    'nfl': 'NFL',
    'eng.1': 'Premier League',
    'esp.1': 'La Liga',
    'ita.1': 'Serie A',
    'ger.1': 'Bundesliga',
    'fra.1': 'Ligue 1',
    'uefa.champions': 'UEFA Champions League',
    'eng.fa': 'FA Cup',
    'esp.copa_del_rey': 'Copa del Rey',
    'ita.coppa_italia': 'Coppa Italia',
    'tennis.atp': 'ATP Tennis'
};

const SPORT_FOR_LEAGUE = (league) =>
    league === 'nba' ? 'basketball' : league === 'nfl' ? 'football' : league.startsWith('tennis') ? 'tennis' : 'soccer';

const applyPageMeta = (template, meta, canonicalUrl) => {
    let html = template;
    html = html.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);
    html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${meta.description}" />`);
    if (meta.keywords) {
        html = html.replace(/<meta name="keywords" content=".*?" \/>/, `<meta name="keywords" content="${meta.keywords}" />`);
    }
    html = html.replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${meta.title}" />`);
    html = html.replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${meta.description}" />`);
    if (html.includes('<link rel="canonical"')) {
        html = html.replace(/<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${canonicalUrl}" />`);
    } else {
        html = html.replace('</head>', `<link rel="canonical" href="${canonicalUrl}" />\n</head>`);
    }
    return html;
};

// Write a static snapshot for any route. routePath '/' overwrites dist/index.html.
const writeStaticPage = (template, routePath, meta, bodyHtml, jsonLd) => {
    const canonicalUrl = `${BASE_URL}${routePath}`;
    const contentHtml = `
        <div class="min-h-screen bg-pantone-cloud text-gray-900">
            <div class="max-w-7xl mx-auto px-4 py-12">${bodyHtml}</div>
        </div>
        ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}`;
    let html = applyPageMeta(template, meta, canonicalUrl);
    html = html.replace('<div id="root"></div>', `<div id="root">${contentHtml}</div>`);
    const outputFilePath = path.join(OUTPUT_DIR, routePath, 'index.html');
    ensureDirectoryExistence(outputFilePath);
    fs.writeFileSync(outputFilePath, html);
    console.log(`Generated static page: ${routePath}`);
};

const breadcrumbLd = (trail) => ({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${BASE_URL}${t.path}` }))
});

const faqLd = (faq) => ({
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
});

const buildFaqHtml = (faq) => faq.map((item) => `
    <div class="bg-white border border-gray-100 rounded-2xl p-6 mb-4">
        <h3 class="font-bold text-lg mb-2">${escapeHtml(item.question)}</h3>
        <p class="text-gray-600">${escapeHtml(item.answer)}</p>
    </div>`).join('');

// Mirror of the standings parsing in services/api.ts fetchStandings (soccer branch)
const parseWcStandings = (data) => {
    const groups = new Map();
    const getStat = (stats, name) => {
        const s = (stats || []).find((x) => x.name === name || x.type === name);
        return s ? s.value : 0;
    };
    const traverse = (node) => {
        if (node.standings && node.standings.entries) {
            const entries = node.standings.entries.map((entry) => ({
                name: entry.team?.displayName || entry.team?.name || '',
                rank: parseInt(getStat(entry.stats, 'rank')) || 0,
                played: parseInt(getStat(entry.stats, 'gamesPlayed')) || 0,
                wins: parseInt(getStat(entry.stats, 'wins')) || 0,
                draws: parseInt(getStat(entry.stats, 'ties')) || 0,
                losses: parseInt(getStat(entry.stats, 'losses')) || 0,
                gd: parseInt(getStat(entry.stats, 'pointDifferential')) || 0,
                points: parseInt(getStat(entry.stats, 'points')) || 0,
                winPct: parseFloat(getStat(entry.stats, 'winPercent')) || 0,
                gb: getStat(entry.stats, 'gamesBehind') || 0
            }));
            entries.sort((a, b) => a.rank - b.rank || b.points - a.points || b.gd - a.gd);
            groups.set(node.name || 'Group', entries);
        } else if (node.children) {
            node.children.forEach(traverse);
        }
    };
    traverse(data);
    return groups;
};

const parseWcMatches = (data) => {
    const events = Array.isArray(data.events) ? data.events : [];
    return events
        .map((event) => {
            const comp = event.competitions?.[0];
            if (!comp) return null;
            const home = comp.competitors?.find((c) => c.homeAway === 'home');
            const away = comp.competitors?.find((c) => c.homeAway === 'away');
            if (!home || !away) return null;
            const state = comp.status?.type?.state || 'pre';
            const date = new Date(event.date);
            return {
                date,
                home: home.team?.displayName || home.athlete?.displayName || 'TBD',
                away: away.team?.displayName || away.athlete?.displayName || 'TBD',
                homeScore: home.score ?? '',
                awayScore: away.score ?? '',
                state,
                statusDetail: comp.status?.type?.shortDetail || '',
                stage: comp.notes?.[0]?.headline || comp.altGameNote || ''
            };
        })
        .filter(Boolean)
        .sort((a, b) => a.date - b.date);
};

// Generic standings cards for any league (soccer tables or US W-L-PCT-GB tables)
const buildStandingsCardsHtml = (groups, sport) => {
    const isUs = sport === 'basketball' || sport === 'football';
    const cards = [];
    for (const [name, entries] of groups) {
        const head = isUs
            ? '<th class="pb-2 text-left">#</th><th class="pb-2 text-left">Team</th><th class="pb-2 text-center">W</th><th class="pb-2 text-center">L</th><th class="pb-2 text-center">PCT</th><th class="pb-2 text-center">GB</th>'
            : '<th class="pb-2 text-left">#</th><th class="pb-2 text-left">Team</th><th class="pb-2 text-center">P</th><th class="pb-2 text-center">W</th><th class="pb-2 text-center">D</th><th class="pb-2 text-center">L</th><th class="pb-2 text-center">GD</th><th class="pb-2 text-center font-bold">Pts</th>';
        const rows = entries.map((e, idx) => {
            const cells = isUs
                ? `<td class="py-2 text-center">${e.wins}</td><td class="py-2 text-center">${e.losses}</td><td class="py-2 text-center">${e.winPct.toFixed(3)}</td><td class="py-2 text-center">${e.gb}</td>`
                : `<td class="py-2 text-center">${e.played}</td><td class="py-2 text-center">${e.wins}</td><td class="py-2 text-center">${e.draws}</td><td class="py-2 text-center">${e.losses}</td><td class="py-2 text-center">${e.gd > 0 ? '+' + e.gd : e.gd}</td><td class="py-2 text-center font-bold">${e.points}</td>`;
            return `<tr><td class="py-2">${idx + 1}</td><td class="py-2 font-semibold">${escapeHtml(e.name)}</td>${cells}</tr>`;
        }).join('');
        cards.push(`
            <div class="bg-white border border-gray-100 rounded-3xl p-5 shadow-lg">
                <h3 class="text-lg font-bold mb-3">${escapeHtml(name)}</h3>
                <table class="w-full text-xs">
                    <thead><tr class="text-gray-400 border-b border-gray-100">${head}</tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`);
    }
    return cards.join('');
};

const buildWcStandingsHtml = (groups) => {
    const renderTable = (name, rows) => `
        <div class="bg-white border border-gray-100 rounded-3xl p-5 shadow-lg">
            <h3 class="text-lg font-bold mb-3">${escapeHtml(name)}</h3>
            <table class="w-full text-xs">
                <thead><tr class="text-gray-400 border-b border-gray-100">
                    <th class="pb-2 text-left">#</th><th class="pb-2 text-left">Team</th>
                    <th class="pb-2 text-center">P</th><th class="pb-2 text-center">W</th>
                    <th class="pb-2 text-center">D</th><th class="pb-2 text-center">L</th>
                    <th class="pb-2 text-center">GD</th><th class="pb-2 text-center font-bold">Pts</th>
                </tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>`;

    if (groups.size > 0) {
        const cards = [];
        for (const [name, entries] of groups) {
            const rows = entries.map((e, idx) => `
                <tr>
                    <td class="py-2">${idx + 1}</td>
                    <td class="py-2 font-semibold">${escapeHtml(e.name)}</td>
                    <td class="py-2 text-center">${e.played}</td>
                    <td class="py-2 text-center">${e.wins}</td>
                    <td class="py-2 text-center">${e.draws}</td>
                    <td class="py-2 text-center">${e.losses}</td>
                    <td class="py-2 text-center">${e.gd > 0 ? '+' + e.gd : e.gd}</td>
                    <td class="py-2 text-center font-bold">${e.points}</td>
                </tr>`).join('');
            cards.push(renderTable(name, rows));
        }
        return cards.join('');
    }

    // Fallback: static draw with zeroed stats
    return WC_GROUPS_FALLBACK.map((group) => renderTable(group.name, group.teams.map((team, idx) => `
        <tr>
            <td class="py-2">${idx + 1}</td>
            <td class="py-2 font-semibold">${escapeHtml(team)}</td>
            <td class="py-2 text-center">0</td><td class="py-2 text-center">0</td>
            <td class="py-2 text-center">0</td><td class="py-2 text-center">0</td>
            <td class="py-2 text-center">0</td><td class="py-2 text-center font-bold">0</td>
        </tr>`).join(''))).join('');
};

const buildWcMatchesHtml = (matches) => {
    if (matches.length === 0) {
        return '<p class="text-gray-500">The full match schedule loads live on this page. The tournament runs from June 11 to July 19, 2026 with 104 matches.</p>';
    }
    const byDate = new Map();
    matches.forEach((m) => {
        const key = m.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
        if (!byDate.has(key)) byDate.set(key, []);
        byDate.get(key).push(m);
    });
    const sections = [];
    for (const [date, dayMatches] of byDate) {
        const rows = dayMatches.map((m) => {
            let result;
            if (m.state === 'post') {
                result = `${escapeHtml(m.homeScore)} - ${escapeHtml(m.awayScore)} (FT)`;
            } else if (m.state === 'in') {
                result = `${escapeHtml(m.homeScore)} - ${escapeHtml(m.awayScore)} (Live)`;
            } else {
                const time = m.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
                result = time;
            }
            const stage = m.stage ? ` <span class="text-gray-400">· ${escapeHtml(m.stage)}</span>` : '';
            return `<li class="py-2 border-b border-gray-100">${escapeHtml(m.home)} vs ${escapeHtml(m.away)} — <strong>${result}</strong>${stage}</li>`;
        }).join('');
        sections.push(`
            <div class="mb-6">
                <h3 class="text-lg font-bold mb-2">${date} <span class="text-sm font-normal text-gray-400">(${dayMatches.length} ${dayMatches.length === 1 ? 'match' : 'matches'})</span></h3>
                <ul class="list-none pl-0 text-gray-700">${rows}</ul>
            </div>`);
    }
    return sections.join('');
};

const buildWcStructuredData = () => ({
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'SportsEvent',
            name: 'FIFA World Cup 2026',
            sport: 'Soccer',
            startDate: '2026-06-11',
            endDate: '2026-07-19',
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            url: `${BASE_URL}/world-cup-2026`,
            description: 'The FIFA World Cup 2026 is the 23rd FIFA World Cup, featuring 48 teams and 104 matches hosted by Canada, Mexico and the United States from June 11 to July 19, 2026.',
            location: {
                '@type': 'Place',
                name: 'Canada, Mexico and United States (16 host cities)',
                address: { '@type': 'PostalAddress', addressCountry: ['CA', 'MX', 'US'] }
            },
            organizer: { '@type': 'Organization', name: 'FIFA', url: 'https://www.fifa.com' }
        },
        {
            '@type': 'FAQPage',
            mainEntity: WC_FAQ.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer }
            }))
        },
        {
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'FIFA World Cup 2026', item: `${BASE_URL}/world-cup-2026` }
            ]
        }
    ]
});

const generateWorldCupPage = async (template) => {
    console.log('Generating static /world-cup-2026 page (GEO)...');

    let groups = new Map();
    let matches = [];
    try {
        groups = parseWcStandings(await fetchJson(WC_STANDINGS_URL));
        console.log(`World Cup standings: ${groups.size} groups loaded.`);
    } catch (e) {
        console.error('World Cup standings fetch failed, using fallback draw:', e.message);
    }
    try {
        matches = parseWcMatches(await fetchJson(WC_SCOREBOARD_URL));
        console.log(`World Cup matches: ${matches.length} loaded.`);
    } catch (e) {
        console.error('World Cup scoreboard fetch failed, using schedule note:', e.message);
    }

    const faqHtml = WC_FAQ.map((item) => `
        <div class="bg-white border border-gray-100 rounded-2xl p-6 mb-4">
            <h3 class="font-bold text-lg mb-2">${escapeHtml(item.question)}</h3>
            <p class="text-gray-600">${escapeHtml(item.answer)}</p>
        </div>`).join('');

    const contentHtml = `
        <div class="min-h-screen bg-pantone-cloud text-gray-900">
            <div class="max-w-7xl mx-auto px-4 py-12">
                <h1 class="text-4xl font-black mb-4">FIFA World Cup 2026 — Standings, Results &amp; Schedule</h1>
                <p class="text-lg text-gray-600 mb-10">48 teams. 104 matches. 3 host nations. The FIFA World Cup 2026 runs from June 11 to July 19, 2026 across Canada, Mexico and the United States. Live data on this page is refreshed from ESPN.</p>

                <section id="groups" class="mb-14">
                    <h2 class="text-3xl font-black mb-2">Group Standings</h2>
                    <p class="text-gray-500 mb-6">All 12 groups. The top 2 teams in each group plus the 8 best third-placed teams advance to the Round of 32.</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">${buildWcStandingsHtml(groups)}</div>
                </section>

                <section id="results" class="mb-14">
                    <h2 class="text-3xl font-black mb-2">Match Results &amp; Schedule</h2>
                    <p class="text-gray-500 mb-6">All 104 matches from the group stage to the final on July 19, 2026 at MetLife Stadium. Kickoff times in UTC.</p>
                    ${buildWcMatchesHtml(matches)}
                </section>

                <section id="faq" class="mb-14 max-w-4xl">
                    <h2 class="text-3xl font-black mb-6">World Cup 2026 FAQ</h2>
                    ${faqHtml}
                </section>

                <p class="text-sm text-gray-400">Data source: ESPN. Updated ${new Date().toISOString().split('T')[0]} · <a href="${BASE_URL}/" class="underline">sportlive.win</a></p>
            </div>
        </div>
        <script type="application/ld+json">${JSON.stringify(buildWcStructuredData())}</script>
    `;

    let html = template;
    html = html.replace(/<title>.*?<\/title>/, `<title>${WC_META.title}</title>`);
    html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${WC_META.description}" />`);
    html = html.replace(/<meta name="keywords" content=".*?" \/>/, `<meta name="keywords" content="${WC_META.keywords}" />`);
    html = html.replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${WC_META.title}" />`);
    html = html.replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${WC_META.description}" />`);
    const canonicalUrl = `${BASE_URL}/world-cup-2026`;
    if (html.includes('<link rel="canonical"')) {
        html = html.replace(/<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${canonicalUrl}" />`);
    } else {
        html = html.replace('</head>', `<link rel="canonical" href="${canonicalUrl}" />\n</head>`);
    }
    html = html.replace('<div id="root"></div>', `<div id="root">${contentHtml}</div>`);

    const outputFilePath = path.join(OUTPUT_DIR, 'world-cup-2026', 'index.html');
    ensureDirectoryExistence(outputFilePath);
    fs.writeFileSync(outputFilePath, html);
    console.log('Generated world-cup-2026 static page.');
};

// ---------------------------------------------------------------------------
// Site-wide GEO: static snapshots for league landing pages, standings pages,
// hub pages (home / leagues / schedule / news / sitemap) and fantasy tools.
// ---------------------------------------------------------------------------
const STANDINGS_LEAGUES = ['nba', 'nfl', 'eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1'];

// Meta copied from the LeagueLandingPage props in App.tsx (keep in sync)
const LANDING_PAGES = [
    {
        path: '/nba-live-scores', league: 'nba',
        title: 'NBA Live Scores, Standings & Schedule 2025',
        description: 'Get real-time NBA scores, live updates, standings, and schedule for the 2025-26 season. Follow your favorite teams with instant match statistics.',
        keywords: 'NBA Scores, NBA Standings, NBA Schedule, Live Basketball Scores, NBA Results 2025, nba games today, nba standings, nba playoffs'
    },
    {
        path: '/tennis', league: 'tennis.atp',
        title: 'ATP Tennis Live Scores & Schedule',
        description: 'Get real-time ATP Tennis scores, live updates, and schedule. Follow your favorite players on the court.',
        keywords: 'Tennis Scores, ATP Standings, ATP Schedule, Live Tennis Scores'
    },
    {
        path: '/nfl-scores', league: 'nfl',
        title: 'NFL Live Scores, Standings & Schedule',
        description: 'Get real-time NFL scores, live updates, standings, and schedule. Follow the road to the Super Bowl with instant match statistics.',
        keywords: 'NFL Scores, NFL Standings, NFL Schedule, Live Football Scores, Super Bowl'
    },
    {
        path: '/champions-league-results', league: 'uefa.champions',
        title: 'UEFA Champions League Results & Fixtures',
        description: 'Follow the UEFA Champions League with live scores, match results, group tables, and knockout stage fixtures. The ultimate European football coverage.',
        keywords: 'Champions League Scores, UCL Results, UEFA Fixtures, Live Football Scores, European Football'
    },
    {
        path: '/premier-league-fixtures', league: 'eng.1',
        title: 'Premier League Live Scores, Table & News',
        description: 'Experience the English Premier League like never before. Live scores, up-to-the-minute table standings, and fixtures for all 20 EPL clubs.',
        keywords: 'Premier League Scores, EPL Table, Premier League Fixtures, Live Football, England Football Results, epl table, football scores'
    },
    {
        path: '/la-liga-standings', league: 'esp.1',
        title: 'La Liga Match Results & Standings',
        description: 'Real-time Spanish La Liga football scores and standings. Follow Real Madrid, Barcelona, and Atletico Madrid with live match statistics.',
        keywords: 'La Liga Scores, Spanish Football, La Liga Table, El Clasico, Live Soccer Results'
    },
    {
        path: '/bundesliga-scores', league: 'ger.1',
        title: 'Bundesliga Scores & Fixtures',
        description: 'Track every German Bundesliga match with live scores, team lineups, and comprehensive stats. The home of German top-flight football.',
        keywords: 'Bundesliga Scores, German Football, Bundesliga Table, Bayern Munich, Dortmund, Live Results'
    },
    {
        path: '/ligue-1-match-stats', league: 'fra.1',
        title: 'Ligue 1 Live Stats & Results',
        description: 'Your source for French Ligue 1 live scores and match statistics. Follow PSG, Marseille, and Lyon with instant goal updates.',
        keywords: 'Ligue 1 Scores, French Football, Ligue 1 Standings, PSG Live, Soccer Stats'
    },
    {
        path: '/serie-a-live-football', league: 'ita.1',
        title: 'Serie A Match Schedule & Standings',
        description: 'Live Italian Serie A football scores, schedule, and league table. Keep up with Juventus, AC Milan, and Inter Milan match results.',
        keywords: 'Serie A Scores, Italian Football, Serie A Table, Calcio, Live Matches'
    },
    {
        path: '/copa-del-rey-scores', league: 'esp.copa_del_rey',
        title: 'Copa del Rey Live Scores & Fixtures',
        description: "Follow the Spanish Copa del Rey with live scores, match results, and tournament fixtures. Real-time updates for Spain's premier cup competition.",
        keywords: 'Copa del Rey Scores, Spanish Cup, Copa del Rey Fixtures, Live Football Scores, Spain Soccer'
    },
    {
        path: '/coppa-italia-results', league: 'ita.coppa_italia',
        title: 'Coppa Italia Match Results & Schedule',
        description: "Get real-time Coppa Italia scores, live updates, and tournament schedule. Follow Italy's top cup competition with instant match statistics.",
        keywords: 'Coppa Italia Scores, Italian Cup, Coppa Italia Fixtures, Live Soccer Results, Italy Football'
    },
    {
        path: '/fa-cup-fixtures', league: 'eng.fa',
        title: 'FA Cup Live Scores, Draw & News',
        description: "Experience the magic of the FA Cup. Live scores, tournament bracket updates, and fixtures for the world's oldest national football competition.",
        keywords: 'FA Cup Scores, FA Cup Draw, FA Cup Fixtures, Live Football, England Cup Results'
    }
];

const leagueFaq = (name) => [
    {
        question: `Where can I check ${name} live scores and results?`,
        answer: `This page shows real-time ${name} scores, results and standings, refreshed from ESPN. Bookmark sportlive.win for instant updates on every match.`
    },
    {
        question: `Where can I see the latest ${name} standings?`,
        answer: `The standings on this page update automatically from ESPN data. You can also visit the dedicated standings page on sportlive.win for the full table and team stats.`
    },
    {
        question: 'Is Sports Match free to use?',
        answer: 'Yes. All live scores, standings, schedules and stats on Sports Match (sportlive.win) are completely free, with no login or subscription required.'
    }
];

const fetchLeagueStandings = async (league) => {
    const sport = SPORT_FOR_LEAGUE(league);
    return parseWcStandings(await fetchJson(`https://site.api.espn.com/apis/v2/sports/${sport}/${league}/standings`));
};

const fetchLeagueMatches = async (league, days = DAYS_TO_FETCH) => {
    const sport = SPORT_FOR_LEAGUE(league);
    const all = [];
    for (let i = 0; i < days; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        try {
            const data = await fetchJson(`https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard?dates=${formatDate(d)}`);
            all.push(...parseWcMatches(data));
        } catch (e) {
            // Skip this day; other days may still succeed
        }
    }
    return all.sort((a, b) => a.date - b.date);
};

const dataFooterHtml = () => `<p class="text-sm text-gray-400">Data source: ESPN. Updated ${new Date().toISOString().split('T')[0]} · <a href="${BASE_URL}/schedule" class="underline">Full schedule</a> · <a href="${BASE_URL}/" class="underline">sportlive.win</a></p>`;

const generateLeagueLandingPages = async (template) => {
    for (const cfg of LANDING_PAGES) {
        try {
            const name = LEAGUE_NAMES[cfg.league];
            const sport = SPORT_FOR_LEAGUE(cfg.league);
            let groups = new Map();
            try {
                groups = await fetchLeagueStandings(cfg.league);
            } catch (e) {
                console.error(`Standings fetch failed for ${cfg.league}:`, e.message);
            }
            const matches = await fetchLeagueMatches(cfg.league);
            const faq = leagueFaq(name);

            const standingsHtml = groups.size > 0 ? `
                <section class="mb-12">
                    <h2 class="text-3xl font-black mb-6">${escapeHtml(name)} Standings</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">${buildStandingsCardsHtml(groups, sport)}</div>
                </section>` : '';
            const matchesHtml = matches.length > 0 ? `
                <section class="mb-12">
                    <h2 class="text-3xl font-black mb-6">Latest Results &amp; Upcoming Fixtures</h2>
                    ${buildWcMatchesHtml(matches)}
                </section>` : `<p class="text-gray-500 mb-12">Live ${escapeHtml(name)} scores and the full schedule load on this page, refreshed from ESPN.</p>`;

            const body = `
                <h1 class="text-4xl font-black mb-4">${escapeHtml(cfg.title)}</h1>
                <p class="text-lg text-gray-600 mb-10">${escapeHtml(cfg.description)}</p>
                ${standingsHtml}
                ${matchesHtml}
                <section class="mb-12 max-w-4xl">
                    <h2 class="text-3xl font-black mb-6">${escapeHtml(name)} FAQ</h2>
                    ${buildFaqHtml(faq)}
                </section>
                ${dataFooterHtml()}`;
            const jsonLd = {
                '@context': 'https://schema.org',
                '@graph': [
                    breadcrumbLd([{ name: 'Home', path: '/' }, { name, path: cfg.path }]),
                    faqLd(faq)
                ]
            };
            writeStaticPage(template, cfg.path, cfg, body, jsonLd);
        } catch (e) {
            console.error(`Error generating ${cfg.path}:`, e.message);
        }
    }
};

const generateStandingsPages = async (template) => {
    for (const league of STANDINGS_LEAGUES) {
        try {
            const name = LEAGUE_NAMES[league];
            const sport = SPORT_FOR_LEAGUE(league);
            let groups = new Map();
            try {
                groups = await fetchLeagueStandings(league);
            } catch (e) {
                console.error(`Standings fetch failed for ${league}:`, e.message);
            }
            const meta = {
                title: `${name} Standings & Stats - Sports Match`,
                description: `Check the latest ${name} standings, team stats, and rankings. Updated in real-time.`,
                keywords: `${name} standings, ${name} table, ${name} rankings, team stats, live standings`
            };
            const standingsHtml = groups.size > 0
                ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">${buildStandingsCardsHtml(groups, sport)}</div>`
                : `<p class="text-gray-500">The full ${escapeHtml(name)} standings table loads live on this page, refreshed from ESPN.</p>`;
            const body = `
                <h1 class="text-4xl font-black mb-4">${escapeHtml(name)} Standings</h1>
                <p class="text-lg text-gray-600 mb-10">Latest ${escapeHtml(name)} standings, team stats and rankings, updated in real-time from ESPN.</p>
                <section class="mb-12">${standingsHtml}</section>
                ${dataFooterHtml()}`;
            const jsonLd = {
                '@context': 'https://schema.org',
                '@graph': [breadcrumbLd([
                    { name: 'Home', path: '/' },
                    { name: 'Leagues', path: '/leagues' },
                    { name: `${name} Standings`, path: `/standings/${league}` }
                ])]
            };
            writeStaticPage(template, `/standings/${league}`, meta, body, jsonLd);
        } catch (e) {
            console.error(`Error generating standings/${league}:`, e.message);
        }
    }
};

const buildTodaySectionsHtml = (todayMatches) => {
    const sections = [];
    for (const [league, matches] of todayMatches) {
        sections.push(`
            <section class="mb-10">
                <h2 class="text-2xl font-black mb-3">${escapeHtml(LEAGUE_NAMES[league] || league)}</h2>
                ${buildWcMatchesHtml(matches)}
            </section>`);
    }
    return sections.join('');
};

const generateHubPages = (template, todayMatches) => {
    const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const todayHtml = todayMatches.size > 0
        ? buildTodaySectionsHtml(todayMatches)
        : '<p class="text-gray-500 mb-10">Today\'s matches load live on this page across NBA, NFL, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League and more, refreshed from ESPN.</p>';

    const hubLinksHtml = `
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">Explore Sports Match</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">
                <li><a class="underline" href="${BASE_URL}/world-cup-2026">FIFA World Cup 2026 — all 12 group standings &amp; 104 match results</a></li>
                <li><a class="underline" href="${BASE_URL}/schedule">Full match schedule</a></li>
                <li><a class="underline" href="${BASE_URL}/leagues">All leagues &amp; standings</a></li>
                <li><a class="underline" href="${BASE_URL}/nba-live-scores">NBA live scores</a> · <a class="underline" href="${BASE_URL}/nfl-scores">NFL scores</a> · <a class="underline" href="${BASE_URL}/premier-league-fixtures">Premier League</a> · <a class="underline" href="${BASE_URL}/champions-league-results">Champions League</a></li>
                <li><a class="underline" href="${BASE_URL}/game-tools">Fantasy sports tools (FPL, NBA, NFL)</a></li>
            </ul>
        </section>`;

    // Home page — keep the default site meta from index.html
    const homeMeta = {
        title: 'Live Scores & Results for NBA, Premier League, La Liga - Sports Match',
        description: 'Get real-time live scores, fixtures, results, and standings for major sports events including NBA, Premier League, La Liga, and UEFA. Fast, accurate, and instantly updated data.'
    };
    const homeBody = `
        <h1 class="text-4xl font-black mb-4">Live Sports Scores &amp; Results Today</h1>
        <p class="text-lg text-gray-600 mb-10">Free real-time scores, fixtures, results and standings for NBA, NFL, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, UEFA Champions League, tennis and the FIFA World Cup 2026. Data refreshed from ESPN. ${dateLabel} (UTC).</p>
        ${todayHtml}
        ${hubLinksHtml}
        ${dataFooterHtml()}`;
    writeStaticPage(template, '/', homeMeta, homeBody, null);

    // /schedule
    const scheduleMeta = {
        title: 'Match Schedule - Upcoming Fixtures - Sports Match',
        description: 'Check upcoming sports fixtures and match schedules for all major leagues.',
        keywords: 'match schedule, fixtures today, NBA schedule, NFL schedule, Premier League fixtures, football schedule'
    };
    const scheduleLinks = [];
    for (let i = 1; i < 14; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        scheduleLinks.push(`<li><a class="underline" href="${BASE_URL}/schedule?date=${dateStr}">${dateStr}</a></li>`);
    }
    const scheduleBody = `
        <h1 class="text-4xl font-black mb-4">Match Schedule &amp; Upcoming Fixtures</h1>
        <p class="text-lg text-gray-600 mb-10">Today's fixtures across all major leagues — NBA, NFL, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League, domestic cups and tennis. ${dateLabel} (UTC).</p>
        ${todayHtml}
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">Schedule by Date</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${scheduleLinks.join('')}</ul>
        </section>
        ${dataFooterHtml()}`;
    writeStaticPage(template, '/schedule', scheduleMeta, scheduleBody, {
        '@context': 'https://schema.org',
        '@graph': [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Schedule', path: '/schedule' }])]
    });

    // /leagues
    const leaguesMeta = {
        title: 'All Leagues - Sports Match',
        description: 'Browse all available sports leagues including NBA, Premier League, La Liga, Bundesliga, and more.',
        keywords: 'sports leagues, NBA standings, Premier League table, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, NFL'
    };
    const standingsLinks = STANDINGS_LEAGUES.map((l) => `<li><a class="underline" href="${BASE_URL}/standings/${l}">${escapeHtml(LEAGUE_NAMES[l])} Standings</a></li>`).join('');
    const landingLinks = LANDING_PAGES.map((p) => `<li><a class="underline" href="${BASE_URL}${p.path}">${escapeHtml(p.title)}</a></li>`).join('');
    const leaguesBody = `
        <h1 class="text-4xl font-black mb-4">All Leagues &amp; Competitions</h1>
        <p class="text-lg text-gray-600 mb-10">Browse every league covered by Sports Match: live scores, standings, results and schedules for basketball, American football, soccer and tennis.</p>
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">League Standings</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${standingsLinks}</ul>
        </section>
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">League Hubs</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${landingLinks}</ul>
        </section>
        ${dataFooterHtml()}`;
    writeStaticPage(template, '/leagues', leaguesMeta, leaguesBody, {
        '@context': 'https://schema.org',
        '@graph': [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Leagues', path: '/leagues' }])]
    });

    // /news
    const newsMeta = {
        title: 'Sports News - Latest Headlines - Sports Match',
        description: 'Stay updated with the latest sports news, transfer rumors, and match previews from around the world.',
        keywords: 'sports news, match previews, transfer news, NBA news, football news, World Cup 2026 news'
    };
    const articleLinks = SEO_PAGES_DATA.map((p) => `<li><a class="underline" href="${BASE_URL}/${p.slug}">${escapeHtml(p.h1 || p.title)}</a></li>`).join('');
    const newsBody = `
        <h1 class="text-4xl font-black mb-4">Sports News, Guides &amp; Match Previews</h1>
        <p class="text-lg text-gray-600 mb-10">Viewing guides, explainers and previews for the biggest events in world sport — from the FIFA World Cup 2026 and Super Bowl LX to the NBA playoffs and Champions League.</p>
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">Latest Guides &amp; Articles</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${articleLinks}</ul>
        </section>
        ${dataFooterHtml()}`;
    writeStaticPage(template, '/news', newsMeta, newsBody, {
        '@context': 'https://schema.org',
        '@graph': [breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'News', path: '/news' }])]
    });

    // /sitemap (HTML)
    const sitemapMeta = {
        title: 'Sitemap - Sports Match',
        description: 'Browse all pages on Sports Match: live scores, standings, schedules, league hubs, fantasy tools and guides.',
        keywords: 'sitemap, sports match pages, live scores site map'
    };
    const staticLinks = STATIC_ROUTES.filter((r) => !r.loc.includes('?')).map((r) => `<li><a class="underline" href="${BASE_URL}${r.loc}">${escapeHtml(r.loc)}</a></li>`).join('');
    const sitemapBody = `
        <h1 class="text-4xl font-black mb-4">Sitemap</h1>
        <p class="text-lg text-gray-600 mb-10">Every main page on Sports Match (sportlive.win).</p>
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">Main Pages</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${staticLinks}</ul>
        </section>
        <section class="mb-10">
            <h2 class="text-2xl font-black mb-3">Guides &amp; Articles</h2>
            <ul class="list-disc pl-6 text-gray-700 space-y-1">${articleLinks}</ul>
        </section>`;
    writeStaticPage(template, '/sitemap', sitemapMeta, sitemapBody, null);
};

// Fantasy / analysis tool pages: static explainer + FAQ for AI crawlers
const TOOL_PAGES = [
    {
        path: '/player-compare',
        title: 'FPL Player Comparison Tool - Stats Radar',
        description: 'Compare Fantasy Premier League players head-to-head. Analyze goals, assists, xG, and more with our interactive radar chart.',
        keywords: 'FPL player comparison, fantasy premier league stats, player radar chart, xG comparison, FPL tools',
        h1: 'FPL Player Comparison Tool',
        intro: 'Compare any two Fantasy Premier League players head-to-head. The interactive radar chart overlays goals, assists, expected goals (xG), expected assists (xA), minutes and form so you can pick the right transfer in seconds.',
        faq: [
            { question: 'How do I compare two FPL players?', answer: 'Open the player comparison tool, search for any two Premier League players, and the radar chart instantly overlays their season stats including goals, assists, xG and xA.' },
            { question: 'Where does the player data come from?', answer: 'Player statistics are sourced from ESPN and Fantasy Premier League data and refreshed regularly throughout the season.' },
            { question: 'Is the FPL comparison tool free?', answer: 'Yes, the tool is completely free with no login required.' }
        ]
    },
    {
        path: '/fixture-difficulty',
        title: 'FPL Fixture Difficulty Ticker - Live FDR',
        description: 'Advanced FPL Fixture Difficulty Ticker with live updates from ESPN data. Plan your transfers with our smart difficulty ratings.',
        keywords: 'FPL fixture difficulty, FDR ticker, fixture difficulty rating, FPL transfer planner, Premier League fixtures',
        h1: 'FPL Fixture Difficulty Ticker',
        intro: 'Plan your Fantasy Premier League transfers with a live fixture difficulty ticker. Every club\'s upcoming fixtures are rated by difficulty so you can target favorable runs and avoid tough stretches.',
        faq: [
            { question: 'What is fixture difficulty rating (FDR)?', answer: 'FDR scores each upcoming fixture by the strength of the opponent, usually on a scale where lower numbers mean easier fixtures. It helps FPL managers plan transfers and captain picks.' },
            { question: 'How often is the ticker updated?', answer: 'Fixtures and difficulty ratings refresh automatically from ESPN data as results come in and the schedule changes.' },
            { question: 'Is the fixture difficulty ticker free?', answer: 'Yes, it is free to use on sportlive.win with no account needed.' }
        ]
    },
    {
        path: '/game-tools',
        title: 'Fantasy Sports Tools Hub - FPL, NBA & NFL - Sports Match',
        description: 'Free fantasy sports tools: FPL player comparison, fixture difficulty, mini-league standings, NBA fantasy dashboard and NFL trending players.',
        keywords: 'fantasy sports tools, FPL tools, NBA fantasy tools, NFL fantasy tools, player comparison, fixture difficulty',
        h1: 'Fantasy Sports Tools Hub',
        intro: 'A free toolkit for fantasy managers across the Premier League, NBA and NFL: player comparison radars, fixture difficulty tickers, budget finders, captaincy picks, mini-league standings, sleeper picks and trending adds.',
        faq: [
            { question: 'Which fantasy games are covered?', answer: 'The hub covers Fantasy Premier League (FPL), NBA fantasy basketball and NFL fantasy football, each with dedicated comparison and planning tools.' },
            { question: 'Do I need an account to use the tools?', answer: 'No. All tools are free and work without login.' }
        ]
    },
    {
        path: '/nba-fantasy',
        title: 'NBA Fantasy Basketball Tools 2026 - Sports Match',
        description: 'Free NBA fantasy basketball tools: player comparison, sleeper picks, back-to-back schedule tracker and a fantasy dashboard for the 2025-26 season.',
        keywords: 'NBA fantasy, fantasy basketball tools, NBA sleeper picks, back to back games, NBA player comparison',
        h1: 'NBA Fantasy Basketball Tools',
        intro: 'Win your NBA fantasy league with a dedicated dashboard: compare players side by side, spot sleeper picks, and track back-to-back games that shape weekly lineups during the 2025-26 season.',
        faq: [
            { question: 'What NBA fantasy tools are available?', answer: 'A fantasy dashboard, head-to-head player comparison, sleeper pick finder and a back-to-back (B2B) schedule tracker for streaming decisions.' },
            { question: 'Why do back-to-back games matter in fantasy basketball?', answer: 'Teams playing on consecutive nights often rest stars, while players with extra games in a week add counting stats — the B2B tracker highlights both edges.' },
            { question: 'Are the NBA fantasy tools free?', answer: 'Yes, all tools on sportlive.win are free with no login.' }
        ]
    },
    {
        path: '/nfl-fantasy',
        title: 'NFL Fantasy Football Tools 2026 - Sports Match',
        description: 'Free NFL fantasy football tools: player comparison, trending waiver adds and schedule difficulty analysis for the 2025-26 season.',
        keywords: 'NFL fantasy, fantasy football tools, waiver wire trending, NFL player comparison, schedule difficulty',
        h1: 'NFL Fantasy Football Tools',
        intro: 'Sharpen your NFL fantasy decisions: compare players head-to-head, see trending waiver-wire adds, and analyze strength of schedule to find the best matchups for the 2025-26 season.',
        faq: [
            { question: 'What NFL fantasy tools are available?', answer: 'Player comparison, trending waiver adds and a schedule difficulty analyzer that grades each team\'s upcoming matchups.' },
            { question: 'How do trending adds help my fantasy team?', answer: 'Trending players show who managers are picking up right now, helping you catch breakout performers before your league mates do.' },
            { question: 'Are the NFL fantasy tools free?', answer: 'Yes, completely free on sportlive.win.' }
        ]
    },
    {
        path: '/fantasy-premier-league',
        title: 'Fantasy Premier League Tools & Guide 2026 - Sports Match',
        description: 'Free FPL tools and guides: player comparison radar, fixture difficulty ticker, budget finder, captaincy picks and mini-league standings.',
        keywords: 'Fantasy Premier League, FPL tools, FPL guide, captain picks, budget finder, FPL mini league standings',
        h1: 'Fantasy Premier League Tools & Guide',
        intro: 'Everything for your FPL season in one place: compare players with the stats radar, plan transfers with the fixture difficulty ticker, find budget enablers, pick your captain and track mini-league standings.',
        faq: [
            { question: 'What FPL tools are included?', answer: 'Player comparison radar, fixture difficulty ticker, budget finder, differential finder, captaincy planner and mini-league standings — all free.' },
            { question: 'How do I pick a good FPL captain?', answer: 'The captaincy tool weighs fixture difficulty, player form and expected minutes to suggest the highest-upside captain for each gameweek.' },
            { question: 'Is this affiliated with the official FPL game?', answer: 'No. Sports Match is an independent toolkit that uses public Premier League and ESPN data to help FPL managers.' }
        ]
    }
];

const generateToolPages = (template) => {
    for (const cfg of TOOL_PAGES) {
        try {
            const body = `
                <h1 class="text-4xl font-black mb-4">${escapeHtml(cfg.h1)}</h1>
                <p class="text-lg text-gray-600 mb-10">${escapeHtml(cfg.intro)}</p>
                <section class="mb-12 max-w-4xl">
                    <h2 class="text-3xl font-black mb-6">FAQ</h2>
                    ${buildFaqHtml(cfg.faq)}
                </section>
                <p class="text-sm text-gray-400">Free tools on <a href="${BASE_URL}/game-tools" class="underline">Sports Match</a> · Data source: ESPN.</p>`;
            const jsonLd = {
                '@context': 'https://schema.org',
                '@graph': [
                    breadcrumbLd([{ name: 'Home', path: '/' }, { name: cfg.h1, path: cfg.path }]),
                    faqLd(cfg.faq)
                ]
            };
            writeStaticPage(template, cfg.path, cfg, body, jsonLd);
        } catch (e) {
            console.error(`Error generating ${cfg.path}:`, e.message);
        }
    }
};

const generateSitePages = async (template) => {
    console.log('Generating site-wide static pages (GEO)...');
    // Today's matches across all leagues, shared by home + schedule pages
    const todayMatches = new Map();
    for (const league of Object.keys(LEAGUE_NAMES)) {
        const matches = await fetchLeagueMatches(league, 1);
        if (matches.length > 0) todayMatches.set(league, matches);
    }
    await generateLeagueLandingPages(template);
    await generateStandingsPages(template);
    generateHubPages(template, todayMatches);
    generateToolPages(template);
    console.log('Site-wide static pages complete.');
};

const generatePages = async () => {
    console.log('Starting static page generation...');
    
    // Fetch NBA keywords before generating pages
    await fetchNBAKeywords();
    await fetchNFLKeywords();

    const generatedUrls = [];

    if (!fs.existsSync(INDEX_HTML_PATH)) {
        console.error(`Error: ${INDEX_HTML_PATH} does not exist. Run "npm run build" first.`);
        process.exit(1);
    }

    const template = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');

    // Generate SEO Landing Pages
    console.log('Generating SEO landing pages...');
    for (const page of SEO_PAGES_DATA) {
        try {
            // Create output directory: dist/[slug]
            const outputFilePath = path.join(OUTPUT_DIR, page.slug, 'index.html');
            ensureDirectoryExistence(outputFilePath);

            let html = template;

            // Replace Title
            html = html.replace(
                /<title>.*?<\/title>/,
                `<title>${page.title}</title>`
            );

            // Replace Description
            html = html.replace(
                /<meta name="description" content=".*?" \/>/,
                `<meta name="description" content="${page.description}" />`
            );

            // Replace Keywords
            if (html.includes('<meta name="keywords"')) {
                 html = html.replace(
                    /<meta name="keywords" content=".*?" \/>/,
                    `<meta name="keywords" content="${page.keyword}" />`
                );
            } else {
                 html = html.replace('</head>', `<meta name="keywords" content="${page.keyword}" />\n</head>`);
            }

            // Add Canonical URL
            const canonicalUrl = `${BASE_URL}/${page.slug}`;
            if (html.includes('<link rel="canonical"')) {
                html = html.replace(
                    /<link rel="canonical" href=".*?" \/>/,
                    `<link rel="canonical" href="${canonicalUrl}" />`
                );
            } else {
                html = html.replace('</head>', `<link rel="canonical" href="${canonicalUrl}" />\n</head>`);
            }

            // Inject Content into #root for SEO
            const contentHtml = `
                <div class="min-h-screen bg-pantone-cloud text-gray-900">
                    <div class="max-w-7xl mx-auto px-4 py-12">
                        <article class="prose lg:prose-xl max-w-none">
                            <h1>${page.h1}</h1>
                            ${page.content}
                        </article>
                    </div>
                </div>
            `;
            html = html.replace('<div id="root"></div>', `<div id="root">${contentHtml}</div>`);

            fs.writeFileSync(outputFilePath, html);
            generatedUrls.push({ loc: `/${page.slug}`, priority: '0.9', changefreq: 'daily' });
            console.log(`Generated ${page.slug}`);

        } catch (e) {
            console.error(`Error generating ${page.slug}:`, e);
        }
    }

    // GEO: static World Cup hub page with real data
    try {
        await generateWorldCupPage(template);
    } catch (e) {
        console.error('Error generating world-cup-2026 static page:', e);
    }

    // GEO: static snapshots for all other major routes
    try {
        await generateSitePages(template);
    } catch (e) {
        console.error('Error generating site-wide static pages:', e);
    }

    for (const league of LEAGUES) {
        console.log(`Processing league: ${league}`);
        
        // Fetch matches for next few days
        for (let i = 0; i < DAYS_TO_FETCH; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const dateStr = formatDate(date);
            
            const sport = SPORT_FOR_LEAGUE(league);
            const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard?dates=${dateStr}`;

            try {
                const data = await fetchJson(url);
                const events = data.events || [];

                for (const event of events) {
                    const matchId = event.id;
                    
                    const competitors = event.competitions[0].competitors;
                    const home = competitors.find(c => c.homeAway === 'home');
                    const away = competitors.find(c => c.homeAway === 'away');
                    
                    const homeName = home.team.displayName;
                    const awayName = away.team.displayName;
                    
                    // Generate Slug: [home-slug]-vs-[away-slug]-[date]-[matchId]
                    const slugify = (text) => text.toLowerCase()
                        .replace(/[^\w\s-]/g, '')
                        .replace(/\s+/g, '-')
                        .replace(/-+/g, '-');
                        
                    const homeSlug = slugify(homeName);
                    const awaySlug = slugify(awayName);
                    const matchDateSlug = dateStr;
                    
                    const urlSlug = `${homeSlug}-vs-${awaySlug}-${matchDateSlug}-${matchId}`;

                    const pageTitle = `${homeName} vs ${awayName} Live Score & How to Watch`;

                    const homeKeywords = getKeywordsForTeam(homeName);
                    const awayKeywords = getKeywordsForTeam(awayName);
                    const allKeywords = [...new Set([...homeKeywords, ...awayKeywords, ...GENERAL_KEYWORDS])];
                    const keywordsStr = allKeywords.join(', ');

                    const description = `Watch ${homeName} vs ${awayName} live. Find out how to watch the game tonight, check live scores, and see match stats. ${allKeywords.slice(0, 3).join('. ')}.`;

                    const outputFilePath = path.join(OUTPUT_DIR, 'match', league, urlSlug, 'index.html');
                    ensureDirectoryExistence(outputFilePath);

                    let content = template;
                    
                    content = content.replace(
                        /<title>.*?<\/title>/, 
                        `<title>${pageTitle}</title>`
                    );

                    content = content.replace(
                        /<meta name="description" content=".*?" \/>/,
                        `<meta name="description" content="${description}" />`
                    );

                    content = content.replace(
                        /<meta name="keywords" content=".*?" \/>/,
                        `<meta name="keywords" content="${keywordsStr}" />`
                    );

                    // Add Canonical URL
                    const canonicalUrl = `${BASE_URL}/match/${league}/${urlSlug}`;
                    if (content.includes('<link rel="canonical"')) {
                        content = content.replace(
                            /<link rel="canonical" href=".*?" \/>/,
                            `<link rel="canonical" href="${canonicalUrl}" />`
                        );
                    } else {
                        content = content.replace('</head>', `<link rel="canonical" href="${canonicalUrl}" />\n</head>`);
                    }

                    // GEO: inject readable match content + SportsEvent structured data
                    const comp = event.competitions[0];
                    const state = comp.status?.type?.state || 'pre';
                    const venue = comp.venue?.fullName || '';
                    const kickoff = new Date(event.date);
                    const kickoffLabel = kickoff.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
                    const leagueName = LEAGUE_NAMES[league] || league;
                    const scoreLine = state === 'post'
                        ? `Final score: ${escapeHtml(homeName)} ${escapeHtml(home.score ?? '')} - ${escapeHtml(away.score ?? '')} ${escapeHtml(awayName)}.`
                        : state === 'in'
                            ? `Live score: ${escapeHtml(homeName)} ${escapeHtml(home.score ?? '')} - ${escapeHtml(away.score ?? '')} ${escapeHtml(awayName)}.`
                            : `Kickoff: ${kickoffLabel}.`;
                    const matchBody = `
                        <h1 class="text-4xl font-black mb-4">${escapeHtml(homeName)} vs ${escapeHtml(awayName)}</h1>
                        <p class="text-lg text-gray-600 mb-6">${escapeHtml(leagueName)} · ${kickoffLabel}</p>
                        <p class="text-xl mb-6"><strong>${scoreLine}</strong></p>
                        ${venue ? `<p class="text-gray-600 mb-6">Venue: ${escapeHtml(venue)}</p>` : ''}
                        <p class="text-gray-600 mb-8">Follow ${escapeHtml(homeName)} vs ${escapeHtml(awayName)} with live scores, match stats and real-time updates on Sports Match. Data refreshed from ESPN.</p>
                        <p class="text-sm text-gray-400"><a href="${BASE_URL}/schedule" class="underline">Full schedule</a> · <a href="${BASE_URL}/leagues" class="underline">All leagues</a> · <a href="${BASE_URL}/" class="underline">sportlive.win</a></p>`;
                    const matchJsonLd = {
                        '@context': 'https://schema.org',
                        '@graph': [
                            {
                                '@type': 'SportsEvent',
                                name: `${homeName} vs ${awayName}`,
                                sport: leagueName,
                                startDate: event.date,
                                eventStatus: 'https://schema.org/EventScheduled',
                                eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                                url: canonicalUrl,
                                homeTeam: { '@type': 'SportsTeam', name: homeName },
                                awayTeam: { '@type': 'SportsTeam', name: awayName },
                                ...(venue ? { location: { '@type': 'Place', name: venue } } : {}),
                                description
                            },
                            breadcrumbLd([
                                { name: 'Home', path: '/' },
                                { name: leagueName, path: '/leagues' },
                                { name: `${homeName} vs ${awayName}`, path: `/match/${league}/${urlSlug}` }
                            ])
                        ]
                    };
                    const matchContentHtml = `
                        <div class="min-h-screen bg-pantone-cloud text-gray-900">
                            <div class="max-w-7xl mx-auto px-4 py-12">${matchBody}</div>
                        </div>
                        <script type="application/ld+json">${JSON.stringify(matchJsonLd)}</script>`;
                    content = content.replace('<div id="root"></div>', `<div id="root">${matchContentHtml}</div>`);

                    fs.writeFileSync(outputFilePath, content);
                    
                    generatedUrls.push(`/match/${league}/${urlSlug}`);
                }
            } catch (err) {
                console.error(`Failed to fetch/process for ${league} on ${dateStr}:`, err.message);
            }
        }
    }
    
    // Generate Sitemap
    generateSitemap(generatedUrls);
    
    console.log('Static page generation complete.');
};

generatePages();
