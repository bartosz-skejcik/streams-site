"use client";

import { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import { fetchMatchDetails } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StreamPlayer } from "@/components/matches/stream-player";
import { StreamList } from "@/components/matches/stream-list";
import {
    getMatchStatusColor,
    type ParsedMatch,
    type Stream,
} from "@/types/api";
import { Calendar, Clock, Play, Users, Trophy, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface MatchPageProps {
    params: Promise<{ id: string }>;
}

function MatchDetailsClient({ matchId }: { matchId: number }) {
    const [match, setMatch] = useState<ParsedMatch | null>(null);
    const [selectedStream, setSelectedStream] = useState<Stream | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadMatch = async () => {
            try {
                setIsLoading(true);
                const matchData = await fetchMatchDetails(matchId);
                setMatch(matchData);

                // Auto-select the first stream if available
                if (matchData.streams.length > 0) {
                    setSelectedStream(matchData.streams[0]);
                }
            } catch (err) {
                console.error("Failed to fetch match details:", err);
                setError("Failed to load match details");
            } finally {
                setIsLoading(false);
            }
        };

        loadMatch();
    }, [matchId]);

    const handleStreamSelect = (stream: Stream) => {
        setSelectedStream(stream);
    };

    const handleStreamError = (streamId: string) => {
        if (match) {
            // Auto-select next available stream on error
            const currentIndex = match.streams.findIndex(
                (s) => s.id === streamId
            );
            const nextStream =
                match.streams[currentIndex + 1] || match.streams[0];
            if (nextStream && nextStream.id !== streamId) {
                setSelectedStream(nextStream);
            }
        }
    };

    if (isLoading) {
        return <MatchDetailsSkeleton />;
    }

    if (error || !match) {
        notFound();
    }

    const statusColor = getMatchStatusColor(match.status);
    const isLive = match.status === "live";

    return (
        <div className="space-y-6">
            {/* Back Navigation */}
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Link>
                </Button>
            </div>

            {/* Header */}
            <div className="flex items-start gap-6">
                <div className="w-32 h-32 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                        src={`https://adstrim.live/static/posters/${match.match_id}.png`}
                        alt={match.match_name}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover"
                        unoptimized
                    />
                </div>

                <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                        <Badge className={statusColor}>
                            {isLive && (
                                <span className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse" />
                            )}
                            {match.status.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{match.sport}</Badge>
                    </div>

                    <h1 className="text-3xl font-bold">{match.match_name}</h1>

                    <div className="flex items-center gap-4 text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Trophy className="h-4 w-4" />
                            <span>{match.tournament}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{match.start_date.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{match.start_date.toLocaleTimeString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <Separator />

            {/* Main Content Grid */}
            {match.streams.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Play className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">
                            No streams available
                        </h3>
                        <p className="text-muted-foreground text-center">
                            Streams will be available closer to the match start
                            time.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                    {/* Stream Player - Takes 2 columns on large screens */}
                    <div className="lg:col-span-2">
                        <StreamPlayer
                            stream={selectedStream}
                            match={{
                                match_name: match.match_name,
                                tournament: match.tournament,
                            }}
                            onStreamError={handleStreamError}
                        />
                    </div>

                    {/* Stream List - Takes 1 column */}
                    <div className="lg:col-span-1">
                        <StreamList
                            streams={match.streams}
                            selectedStreamId={selectedStream?.id || null}
                            onStreamSelect={handleStreamSelect}
                        />
                    </div>
                </div>
            )}

            {/* Match Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Match Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Match ID:
                            </span>
                            <span className="font-mono text-sm">
                                {match.match_id}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Sport:
                            </span>
                            <span>{match.sport}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Tournament:
                            </span>
                            <span>{match.tournament}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Status:
                            </span>
                            <Badge className={statusColor}>
                                {match.status.toUpperCase()}
                            </Badge>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Start Time:
                            </span>
                            <span className="text-sm">
                                {match.start_date.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                Available Streams:
                            </span>
                            <Badge
                                variant="outline"
                                className="flex items-center gap-1"
                            >
                                <Users className="h-3 w-3" />
                                {match.streams.length}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Button asChild variant="outline" className="w-full">
                            <Link
                                href={`/sports/${match.sport
                                    .toLowerCase()
                                    .replace(" ", "-")}`}
                            >
                                <Trophy className="h-4 w-4 mr-2" />
                                More {match.sport} Matches
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full">
                            <Link href="/live">
                                <Play className="h-4 w-4 mr-2" />
                                View All Live Matches
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full">
                            <Link href="/upcoming">
                                <Calendar className="h-4 w-4 mr-2" />
                                Upcoming Matches
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function MatchPage({ params }: MatchPageProps) {
    const [matchId, setMatchId] = useState<number | null>(null);

    useEffect(() => {
        const getParams = async () => {
            const resolvedParams = await params;
            const id = parseInt(resolvedParams.id);

            if (isNaN(id)) {
                notFound();
            }

            setMatchId(id);
        };

        getParams();
    }, [params]);

    if (matchId === null) {
        return (
            <div className="container mx-auto p-6">
                <MatchDetailsSkeleton />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6">
            <MatchDetailsClient matchId={matchId} />
        </div>
    );
}

function MatchDetailsSkeleton() {
    return (
        <div className="space-y-6">
            {/* Header skeleton */}
            <div className="flex items-start gap-6">
                <div className="w-32 h-32 bg-muted rounded-lg animate-pulse" />
                <div className="flex-1 space-y-3">
                    <div className="flex gap-2">
                        <div className="h-5 w-16 bg-muted rounded animate-pulse" />
                        <div className="h-5 w-20 bg-muted rounded animate-pulse" />
                    </div>
                    <div className="h-8 w-3/4 bg-muted rounded animate-pulse" />
                    <div className="flex gap-4">
                        <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                        <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                        <div className="h-4 w-16 bg-muted rounded animate-pulse" />
                    </div>
                </div>
            </div>

            {/* Player and streams skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="h-6 w-32 bg-muted rounded animate-pulse" />
                        </CardHeader>
                        <CardContent>
                            <div className="w-full h-64 bg-muted rounded animate-pulse" />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <div className="h-6 w-40 bg-muted rounded animate-pulse" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {Array.from({ length: 3 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="h-16 w-full bg-muted rounded animate-pulse"
                                    />
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
