import { Suspense } from "react";
import { MatchesGrid } from "@/components/ui/matches-grid";
import { fetchUpcomingMatches } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Zap, Calendar, Trophy, Users, Globe } from "lucide-react";
import { type ParsedMatch, type Sport } from "@/types/api";
import { MatchCard } from "@/components/ui/match-card";

// Helper function to group matches by sport
function groupMatchesBySport(
    matches: ParsedMatch[]
): Record<Sport, ParsedMatch[]> {
    return matches.reduce((groups, match) => {
        const sport = match.sport;
        if (!groups[sport]) {
            groups[sport] = [];
        }
        groups[sport].push(match);
        return groups;
    }, {} as Record<Sport, ParsedMatch[]>);
}

// Helper function to get sport icon
function getSportIcon(sport: Sport) {
    switch (sport) {
        case "Football":
            return "⚽";
        case "American Football":
            return "🏈";
        case "Basketball":
            return "🏀";
        case "Ice Hockey":
            return "🏒";
        case "Tennis":
            return "🎾";
        case "Baseball":
            return "⚾";
        case "Volleyball":
            return "🏐";
        case "Rugby":
            return "🏉";
        case "Handball":
            return "🤾";
        case "Darts":
            return "🎯";
        case "Snooker":
            return "🎱";
        case "Motorsport":
            return "🏎️";
        default:
            return "🏆";
    }
}

async function SportCategories() {
    const allMatches = await fetchUpcomingMatches();
    const liveMatches = allMatches.filter((match) => match.status === "live");
    const upcomingMatches = allMatches.filter(
        (match) => match.status === "scheduled"
    );

    // Group live matches by sport
    const liveMatchesBySport = groupMatchesBySport(liveMatches);
    const upcomingMatchesBySport = groupMatchesBySport(upcomingMatches);

    // Get all sports that have either live or upcoming matches
    const allSports = new Set([
        ...Object.keys(liveMatchesBySport),
        ...Object.keys(upcomingMatchesBySport),
    ]) as Set<Sport>;

    const sortedSports = Array.from(allSports).sort((a, b) => {
        const aLiveCount = liveMatchesBySport[a]?.length || 0;
        const bLiveCount = liveMatchesBySport[b]?.length || 0;

        // Sort by live matches first, then alphabetically
        if (aLiveCount !== bLiveCount) {
            return bLiveCount - aLiveCount;
        }
        return a.localeCompare(b);
    });

    return (
        <div className="space-y-8">
            {/* Live Matches Section */}
            {liveMatches.length > 0 && (
                <div className="space-y-6">
                    <div className="flex items-center gap-2">
                        <Zap className="h-6 w-6 text-red-500" />
                        <h2 className="text-2xl font-bold">Live Now</h2>
                        <Badge variant="destructive" className="ml-2">
                            {liveMatches.length} LIVE
                        </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                        {liveMatches.slice(0, 8).map((match) => (
                            <MatchCard key={match.id} match={match} />
                        ))}
                    </div>
                </div>
            )}

            {/* Sports Categories */}
            <div className="space-y-8">
                <div className="flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-bold">Browse by Sport</h2>
                </div>

                {sortedSports.map((sport) => {
                    const sportLiveMatches = liveMatchesBySport[sport] || [];
                    const sportUpcomingMatches =
                        upcomingMatchesBySport[sport] || [];
                    const totalMatches =
                        sportLiveMatches.length + sportUpcomingMatches.length;

                    if (totalMatches === 0) return null;

                    // Show live matches first, then upcoming
                    const displayMatches = [
                        ...sportLiveMatches.slice(0, 4),
                        ...sportUpcomingMatches.slice(
                            0,
                            Math.max(0, 4 - sportLiveMatches.length)
                        ),
                    ];

                    return (
                        <div key={sport} className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">
                                        {getSportIcon(sport)}
                                    </span>
                                    <div>
                                        <h3 className="text-xl font-semibold">
                                            {sport}
                                        </h3>
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            {sportLiveMatches.length > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                                    <span>
                                                        {
                                                            sportLiveMatches.length
                                                        }{" "}
                                                        live
                                                    </span>
                                                </div>
                                            )}
                                            {sportUpcomingMatches.length >
                                                0 && (
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    <span>
                                                        {
                                                            sportUpcomingMatches.length
                                                        }{" "}
                                                        upcoming
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {totalMatches > 4 && (
                                    <a
                                        href={`/sports/${sport
                                            .toLowerCase()
                                            .replace(" ", "-")}`}
                                        className="text-sm text-primary hover:underline"
                                    >
                                        View all {totalMatches} matches →
                                    </a>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {displayMatches.map((match) => (
                                    <div key={match.id} className="w-full">
                                        <MatchCard match={match} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="space-y-8">
            {/* Hero skeleton */}
            <div className="text-center space-y-4 py-8">
                <Skeleton className="h-10 w-96 mx-auto" />
                <Skeleton className="h-6 w-[600px] mx-auto" />
            </div>

            {/* Stats skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader className="space-y-0 pb-2">
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-16 mb-1" />
                            <Skeleton className="h-3 w-32" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Matches skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i}>
                        <div className="relative">
                            <Skeleton className="h-40 w-full rounded-t-lg" />
                            <div className="absolute top-3 left-3">
                                <Skeleton className="h-5 w-12" />
                            </div>
                            <div className="absolute top-3 right-3">
                                <Skeleton className="h-5 w-16" />
                            </div>
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="flex justify-between">
                                <Skeleton className="h-3 w-20" />
                                <Skeleton className="h-3 w-16" />
                            </div>
                            <Skeleton className="h-4 w-3/4" />
                            <div className="flex justify-between">
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="h-3 w-16" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default function HomePage() {
    return (
        <div className="container mx-auto p-6 space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 py-8">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                    Welcome to StreamSports
                </h1>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                    Watch live sports matches and events from around the world.
                    Discover upcoming games, follow your favorite teams, and
                    never miss a moment.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Live Matches
                        </CardTitle>
                        <Zap className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <Suspense fallback={<Skeleton className="h-8 w-16" />}>
                            <LiveMatchCount />
                        </Suspense>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Streams
                        </CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <Suspense fallback={<Skeleton className="h-8 w-16" />}>
                            <TotalStreamCount />
                        </Suspense>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Sports Available
                        </CardTitle>
                        <Globe className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <Suspense fallback={<Skeleton className="h-8 w-16" />}>
                            <SportCount />
                        </Suspense>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content */}
            <Suspense fallback={<LoadingSkeleton />}>
                <SportCategories />
            </Suspense>
        </div>
    );
}

async function LiveMatchCount() {
    const matches = await fetchUpcomingMatches();
    const liveMatches = matches.filter((match) => match.status === "live");

    return (
        <div>
            <div className="text-2xl font-bold">{liveMatches.length}</div>
            <p className="text-xs text-muted-foreground">
                Currently broadcasting
            </p>
        </div>
    );
}

async function TotalStreamCount() {
    const matches = await fetchUpcomingMatches();
    const totalStreams = matches.reduce(
        (sum, match) => sum + match.streams.length,
        0
    );

    return (
        <div>
            <div className="text-2xl font-bold">{totalStreams}</div>
            <p className="text-xs text-muted-foreground">Available streams</p>
        </div>
    );
}

async function SportCount() {
    const matches = await fetchUpcomingMatches();
    const uniqueSports = new Set(matches.map((match) => match.sport));

    return (
        <div>
            <div className="text-2xl font-bold">{uniqueSports.size}</div>
            <p className="text-xs text-muted-foreground">Different sports</p>
        </div>
    );
}
