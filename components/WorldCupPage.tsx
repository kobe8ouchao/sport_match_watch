import React, { useEffect, useMemo, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import { MapPin, Calendar, Ticket, Trophy, Users, Globe, Loader2 } from 'lucide-react';
import { fetchStandings, fetchWorldCupMatches } from '../services/api';
import { StandingEntry } from '../types';
import { MatchWithHot, DEFAULT_TEAM_LOGO } from '../constants';

const COUNTRY_CODES: { [key: string]: string } = {
    'Mexico': 'mx',
    'South Africa': 'za',
    'South Korea': 'kr',
    'Canada': 'ca',
    'Qatar': 'qa',
    'Switzerland': 'ch',
    'Brazil': 'br',
    'Morocco': 'ma',
    'Haiti': 'ht',
    'Scotland': 'gb-sct',
    'United States': 'us',
    'Paraguay': 'py',
    'Australia': 'au',
    'Germany': 'de',
    'Curaçao': 'cw',
    'Ivory Coast': 'ci',
    'Ecuador': 'ec',
    'Netherlands': 'nl',
    'Japan': 'jp',
    'Tunisia': 'tn',
    'Belgium': 'be',
    'Egypt': 'eg',
    'Iran': 'ir',
    'New Zealand': 'nz',
    'Spain': 'es',
    'Cape Verde': 'cv',
    'Saudi Arabia': 'sa',
    'Uruguay': 'uy',
    'France': 'fr',
    'Senegal': 'sn',
    'Norway': 'no',
    'Argentina': 'ar',
    'Algeria': 'dz',
    'Austria': 'at',
    'Jordan': 'jo',
    'Portugal': 'pt',
    'Uzbekistan': 'uz',
    'Colombia': 'co',
    'England': 'gb-eng',
    'Croatia': 'hr',
    'Ghana': 'gh',
    'Panama': 'pa'
};

const getFlagUrl = (countryName: string) => {
    const code = COUNTRY_CODES[countryName];
    if (code) {
        return `https://flagcdn.com/w40/${code}.png`;
    }
    return null;
};

const GROUPS = [
    {
        name: 'Group A',
        teams: ['Mexico', 'South Africa', 'South Korea', 'European Playoff D']
    },
    {
        name: 'Group B',
        teams: ['Canada', 'European Playoff A', 'Qatar', 'Switzerland']
    },
    {
        name: 'Group C',
        teams: ['Brazil', 'Morocco', 'Haiti', 'Scotland']
    },
    {
        name: 'Group D',
        teams: ['United States', 'Paraguay', 'Australia', 'European Playoff C']
    },
    {
        name: 'Group E',
        teams: ['Germany', 'Curaçao', 'Ivory Coast', 'Ecuador']
    },
    {
        name: 'Group F',
        teams: ['Netherlands', 'Japan', 'European Playoff B', 'Tunisia']
    },
    {
        name: 'Group G',
        teams: ['Belgium', 'Egypt', 'Iran', 'New Zealand']
    },
    {
        name: 'Group H',
        teams: ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay']
    },
    {
        name: 'Group I',
        teams: ['France', 'Senegal', 'FIFA Playoff 2', 'Norway']
    },
    {
        name: 'Group J',
        teams: ['Argentina', 'Algeria', 'Austria', 'Jordan']
    },
    {
        name: 'Group K',
        teams: ['Portugal', 'FIFA Playoff 1', 'Uzbekistan', 'Colombia']
    },
    {
        name: 'Group L',
        teams: ['England', 'Croatia', 'Ghana', 'Panama']
    }
];

// FAQ content for users and generative engines (kept in sync with the FAQPage JSON-LD below)
const FAQ_ITEMS: { question: string; answer: string }[] = [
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

// Structured data for search engines and AI crawlers (GEO)
const WORLD_CUP_STRUCTURED_DATA = {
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
            url: 'https://sportlive.win/world-cup-2026',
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
            mainEntity: FAQ_ITEMS.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: { '@type': 'Answer', text: item.answer }
            }))
        },
        {
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sportlive.win/' },
                { '@type': 'ListItem', position: 2, name: 'FIFA World Cup 2026', item: 'https://sportlive.win/world-cup-2026' }
            ]
        }
    ]
};

type StageFilter = 'all' | 'group' | 'knockout';

const isGroupStageMatch = (m: MatchWithHot) =>
    (m.tournamentName || '').toLowerCase().includes('group');

const WorldCupPage: React.FC<{ toggleTheme: () => void; darkMode: boolean }> = ({ toggleTheme, darkMode }) => {
    const [standings, setStandings] = useState<StandingEntry[]>([]);
    const [standingsLoading, setStandingsLoading] = useState(true);
    const [matches, setMatches] = useState<MatchWithHot[]>([]);
    const [matchesLoading, setMatchesLoading] = useState(true);
    const [stageFilter, setStageFilter] = useState<StageFilter>('all');

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchStandings('fifa.world');
                setStandings(data);
            } catch (error) {
                console.error('Failed to load World Cup standings', error);
            } finally {
                setStandingsLoading(false);
            }
        };
        load();
    }, []);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchWorldCupMatches();
                setMatches(data);
            } catch (error) {
                console.error('Failed to load World Cup matches', error);
            } finally {
                setMatchesLoading(false);
            }
        };
        load();
    }, []);

    // Group live standings by group name; fall back to static draw when API has no data
    const groupStandings = useMemo(() => {
        const map = new Map<string, StandingEntry[]>();
        standings.forEach((entry) => {
            const group = entry.group || 'Group';
            if (!map.has(group)) map.set(group, []);
            map.get(group)!.push(entry);
        });
        map.forEach((entries) => {
            entries.sort((a, b) =>
                (a.stats.rank || 0) - (b.stats.rank || 0) ||
                (b.stats.points || 0) - (a.stats.points || 0) ||
                (b.stats.goalDiff || 0) - (a.stats.goalDiff || 0)
            );
        });
        return map;
    }, [standings]);

    const filteredMatches = useMemo(() => {
        if (stageFilter === 'group') return matches.filter(isGroupStageMatch);
        if (stageFilter === 'knockout') return matches.filter(m => !isGroupStageMatch(m));
        return matches;
    }, [matches, stageFilter]);

    const matchesByDate = useMemo(() => {
        const groups = new Map<string, MatchWithHot[]>();
        filteredMatches.forEach((m) => {
            const key = m.startTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(m);
        });
        return Array.from(groups.entries());
    }, [filteredMatches]);

    const renderMatchRow = (m: MatchWithHot) => {
        const finished = m.status === 'FINISHED';
        const live = m.status === 'LIVE';
        const timeLabel = m.startTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        const homeWin = finished && m.homeScore > m.awayScore;
        const awayWin = finished && m.awayScore > m.homeScore;

        return (
            <button
                key={m.id}
                onClick={() => window.open(`/match/fifa.world/${m.id}`, '_blank')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors text-left"
            >
                {/* Status */}
                <span className={`w-12 shrink-0 text-xs font-bold text-center px-1.5 py-1 rounded-full ${
                    live
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse'
                        : finished
                            ? 'bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400'
                            : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                }`}>
                    {live ? (m.minute || 'LIVE') : finished ? 'FT' : timeLabel}
                </span>

                {/* Home team */}
                <span className={`flex-1 flex items-center justify-end gap-2 min-w-0 ${homeWin ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                    <span className="truncate text-sm">{m.homeTeam.name}</span>
                    <img
                        src={m.homeTeam.logo || DEFAULT_TEAM_LOGO}
                        alt={m.homeTeam.name}
                        className="w-6 h-6 object-contain shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_TEAM_LOGO; }}
                    />
                </span>

                {/* Score / time */}
                <span className="w-16 shrink-0 text-center font-black text-base text-gray-900 dark:text-white tabular-nums">
                    {finished || live ? `${m.homeScore} - ${m.awayScore}` : 'vs'}
                </span>

                {/* Away team */}
                <span className={`flex-1 flex items-center gap-2 min-w-0 ${awayWin ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                    <img
                        src={m.awayTeam.logo || DEFAULT_TEAM_LOGO}
                        alt={m.awayTeam.name}
                        className="w-6 h-6 object-contain shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_TEAM_LOGO; }}
                    />
                    <span className="truncate text-sm">{m.awayTeam.name}</span>
                </span>

                {/* Stage badge */}
                {m.tournamentName && (
                    <span className="hidden md:inline-block shrink-0 text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-full max-w-[140px] truncate">
                        {m.tournamentName}
                    </span>
                )}
            </button>
        );
    };

    return (
        <div className={`min-h-screen transition-colors duration-500 relative overflow-x-hidden flex flex-col ${darkMode ? 'bg-zinc-950 text-white' : 'bg-pantone-cloud text-gray-900'}`}>
            <script type="application/ld+json">{JSON.stringify(WORLD_CUP_STRUCTURED_DATA)}</script>
             {/* Background Effects */}
             <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-5%] w-[800px] h-[800px] rounded-full bg-blue-100/50 dark:bg-blue-900/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[700px] h-[700px] rounded-full bg-green-100/40 dark:bg-green-900/10 blur-[120px]" />
            </div>

            <div className="relative z-10 w-full flex-grow flex flex-col">
                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <Header
                        darkMode={darkMode}
                        toggleTheme={toggleTheme}
                        onOpenCalendar={() => {}}
                        isCalendarOpen={false}
                        hideCalendarButton
                    />
                </div>

                {/* Hero Banner */}
                <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-black/80 to-black z-10"></div>
                    {/* Abstract Stadium/Crowd Background */}
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522770179533-24471fcdba45?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-40 z-0"></div>
                    
                    <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
                        <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 text-sm font-bold uppercase tracking-widest">
                            <Globe size={16} /> Official Tournament Page
                        </div>
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter mb-6 drop-shadow-2xl">
                            FIFA World Cup <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">2026™</span>
                        </h1>
                        <p className="text-xl md:text-2xl text-white/80 font-medium max-w-3xl mx-auto mb-10 leading-relaxed">
                            Canada, Mexico, and the United States welcome the world for the biggest sporting event ever. 
                            <span className="block mt-2 text-white font-bold">48 Teams. 104 Matches. 3 Host Nations.</span>
                        </p>
                        
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <a href="#groups" className="px-8 py-4 rounded-full bg-white text-gray-900 font-bold text-lg hover:scale-105 transition-transform shadow-xl w-full sm:w-auto">
                                Group Standings
                            </a>
                            <a href="#results" className="px-8 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-lg hover:bg-white/20 transition-colors w-full sm:w-auto">
                                Match Results
                            </a>
                            <a href="#info" className="px-8 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-lg hover:bg-white/20 transition-colors w-full sm:w-auto">
                                Tournament Info
                            </a>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-20">
                    
                    {/* Group Standings Section */}
                    <section id="groups" className="scroll-mt-24">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">Group Standings</h2>
                                <p className="text-gray-500 dark:text-gray-400 text-lg">
                                    Live tables for all 12 groups. Top 2 teams advance to the Round of 32.
                                </p>
                            </div>
                            {standingsLoading && <Loader2 className="animate-spin text-gray-400 shrink-0" size={24} />}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {GROUPS.map((group) => {
                                const entries = groupStandings.get(group.name) || [];
                                const hasLiveData = entries.length > 0;
                                return (
                                    <div key={group.name} className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-3xl p-5 shadow-lg hover:shadow-xl transition-shadow">
                                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-white/10">
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{group.name}</h3>
                                            <Trophy size={18} className="text-yellow-500" />
                                        </div>
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-50 dark:border-white/5">
                                                    <th className="pb-2 pl-1 w-5 text-left">#</th>
                                                    <th className="pb-2 text-left">Team</th>
                                                    <th className="pb-2 text-center w-6">P</th>
                                                    <th className="pb-2 text-center w-6">W</th>
                                                    <th className="pb-2 text-center w-6">D</th>
                                                    <th className="pb-2 text-center w-6">L</th>
                                                    <th className="pb-2 text-center w-8">GD</th>
                                                    <th className="pb-2 text-center w-8 font-bold">Pts</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {hasLiveData ? entries.map((entry, idx) => (
                                                    <tr key={entry.team.id} className={`border-l-2 ${idx < 2 ? 'border-l-green-400' : 'border-l-transparent'}`}>
                                                        <td className="py-2 pl-1 text-gray-500 dark:text-gray-400 font-medium">{idx + 1}</td>
                                                        <td className="py-2">
                                                            <div className="flex items-center gap-1.5">
                                                                <img
                                                                    src={entry.team.logo || getFlagUrl(entry.team.name) || DEFAULT_TEAM_LOGO}
                                                                    alt={entry.team.shortName}
                                                                    className="w-4 h-4 object-contain shrink-0"
                                                                    onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_TEAM_LOGO; }}
                                                                />
                                                                <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[80px]" title={entry.team.name}>
                                                                    {entry.team.shortName}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-2 text-center text-gray-500">{entry.stats.gamesPlayed}</td>
                                                        <td className="py-2 text-center text-gray-500">{entry.stats.wins}</td>
                                                        <td className="py-2 text-center text-gray-500">{entry.stats.draws}</td>
                                                        <td className="py-2 text-center text-gray-500">{entry.stats.losses}</td>
                                                        <td className="py-2 text-center text-gray-500">
                                                            {(entry.stats.goalDiff || 0) > 0 ? `+${entry.stats.goalDiff}` : entry.stats.goalDiff}
                                                        </td>
                                                        <td className="py-2 text-center font-bold text-gray-900 dark:text-white">{entry.stats.points}</td>
                                                    </tr>
                                                )) : group.teams.map((team, idx) => {
                                                    const flagUrl = getFlagUrl(team);
                                                    return (
                                                        <tr key={team} className="border-l-2 border-l-transparent">
                                                            <td className="py-2 pl-1 text-gray-500 dark:text-gray-400 font-medium">{idx + 1}</td>
                                                            <td className="py-2">
                                                                <div className="flex items-center gap-1.5">
                                                                    {flagUrl ? (
                                                                        <img src={flagUrl} alt={`${team} flag`} className="w-4 h-3 object-cover rounded-sm shrink-0" />
                                                                    ) : (
                                                                        <Globe size={14} className="text-gray-400 shrink-0" />
                                                                    )}
                                                                    <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[80px]" title={team}>
                                                                        {team}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="py-2 text-center text-gray-400">0</td>
                                                            <td className="py-2 text-center text-gray-400">0</td>
                                                            <td className="py-2 text-center text-gray-400">0</td>
                                                            <td className="py-2 text-center text-gray-400">0</td>
                                                            <td className="py-2 text-center text-gray-400">0</td>
                                                            <td className="py-2 text-center font-bold text-gray-500">0</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Match Results Section */}
                    <section id="results" className="scroll-mt-24">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">Match Results & Schedule</h2>
                                <p className="text-gray-500 dark:text-gray-400 text-lg">
                                    All 104 matches from the group stage to the final.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {([
                                    { key: 'all', label: 'All' },
                                    { key: 'group', label: 'Group Stage' },
                                    { key: 'knockout', label: 'Knockout' },
                                ] as { key: StageFilter; label: string }[]).map(({ key, label }) => (
                                    <button
                                        key={key}
                                        onClick={() => setStageFilter(key)}
                                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                                            stageFilter === key
                                                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 border-gray-900 dark:border-white'
                                                : 'bg-white/80 dark:bg-white/5 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {matchesLoading ? (
                            <div className="flex justify-center items-center py-20">
                                <Loader2 className="animate-spin text-gray-400" size={40} />
                            </div>
                        ) : matchesByDate.length > 0 ? (
                            <div className="space-y-8">
                                {matchesByDate.map(([date, dayMatches]) => (
                                    <div key={date} className="space-y-3">
                                        <div className="flex items-center space-x-3 border-b border-gray-200 dark:border-white/10 pb-2">
                                            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">{date}</h3>
                                            <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                                                {dayMatches.length} {dayMatches.length === 1 ? 'Match' : 'Matches'}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {dayMatches.map(renderMatchRow)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-white/5 rounded-3xl p-12 text-center border border-dashed border-gray-200 dark:border-white/10">
                                <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400 font-medium">
                                    Match data is not available yet. Check back once the tournament schedule is published.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* SEO / Info Section */}
                    <section id="info" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start scroll-mt-24">
                         <div className="lg:col-span-8 space-y-8">
                            <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white">Tournament Information</h2>
                            
                            <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300">
                                <p>
                                    The <strong>FIFA World Cup 2026™</strong> will be the 23rd FIFA World Cup, the quadrennial international men's football championship contested by the national teams of the member associations of FIFA. The tournament will take place from a period of <strong>June 11 to July 19, 2026</strong>. It will be jointly hosted by 16 cities in three North American countries: Canada, Mexico, and the United States. The tournament will be the first hosted by three nations.
                                </p>
                                <p>
                                    This tournament will be the first to include 48 teams, expanded from 32. The United 2026 bid beat a rival bid by Morocco during a final vote at the 68th FIFA Congress in Moscow. It will be the first World Cup since 2002 to be hosted by more than one nation. With its past hosting of the 1970 and 1986 tournaments, Mexico will become the first country to host or co-host the men's World Cup three times. The United States last hosted the World Cup in 1994, whereas it will be Canada's first time hosting or co-hosting the men's tournament.
                                </p>
                                
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Host Cities & Venues</h3>
                                <p>
                                    Matches will be played in 16 venues across the three host nations. The United States will host 78 matches, including every match from the quarterfinals onward, while neighboring Canada and Mexico will each host 13 matches.
                                </p>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 list-none pl-0">
                                    <li className="flex items-center gap-2"><MapPin size={18} className="text-blue-500" /> <span>Toronto, Vancouver (Canada)</span></li>
                                    <li className="flex items-center gap-2"><MapPin size={18} className="text-green-500" /> <span>Mexico City, Guadalajara, Monterrey (Mexico)</span></li>
                                    <li className="flex items-center gap-2"><MapPin size={18} className="text-red-500" /> <span>New York/New Jersey, Los Angeles, Dallas, etc. (USA)</span></li>
                                </ul>

                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Tickets & Hospitality</h3>
                                <p>
                                    Supporter Entry Tier tickets are priced at USD 60 and will be available for all 104 matches, including the FIFA World Cup 2026 final. Fans can apply for tickets during the random selection draw phases. Hospitality packages offering luxurious comfort and first-class amenities are also available for those seeking a premium experience.
                                </p>
                            </div>
                         </div>

                         <div className="lg:col-span-4 space-y-6 sticky top-24">
                            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-8 text-white shadow-xl">
                                <Calendar className="w-12 h-12 mb-4 opacity-80" />
                                <h3 className="text-2xl font-bold mb-2">Key Dates</h3>
                                <div className="space-y-4">
                                    <div>
                                        <div className="text-sm opacity-70 uppercase tracking-wider font-bold">Opening Match</div>
                                        <div className="text-xl font-bold">June 11, 2026</div>
                                        <div className="text-sm opacity-80">Estadio Azteca, Mexico City</div>
                                    </div>
                                    <div>
                                        <div className="text-sm opacity-70 uppercase tracking-wider font-bold">Final Match</div>
                                        <div className="text-xl font-bold">July 19, 2026</div>
                                        <div className="text-sm opacity-80">MetLife Stadium, New York/New Jersey</div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-white/10 rounded-3xl p-8 shadow-lg">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                                        <Users size={24} />
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">Qualified Teams</div>
                                        <div className="text-2xl font-black text-gray-900 dark:text-white">48 Nations</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full">
                                        <Ticket size={24} />
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Matches</div>
                                        <div className="text-2xl font-black text-gray-900 dark:text-white">104 Games</div>
                                    </div>
                                </div>
                            </div>
                         </div>
                    </section>

                    {/* FAQ Section (GEO: directly quotable answers for AI engines) */}
                    <section id="faq" className="scroll-mt-24">
                        <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-10">
                            World Cup 2026 FAQ
                        </h2>
                        <div className="space-y-4 max-w-4xl">
                            {FAQ_ITEMS.map((item) => (
                                <details
                                    key={item.question}
                                    className="group bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-6 shadow-sm open:shadow-md transition-shadow"
                                >
                                    <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-lg text-gray-900 dark:text-white">
                                        <h3 className="text-lg font-bold">{item.question}</h3>
                                        <span className="shrink-0 text-gray-400 group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
                                    </summary>
                                    <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">{item.answer}</p>
                                </details>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default WorldCupPage;