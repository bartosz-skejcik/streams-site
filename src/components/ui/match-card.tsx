"use client";

import { Badge } from "@/components/ui/badge";
import { getMatchStatusColor, type ParsedMatch } from "@/types/api";
import { Calendar, Users, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { enhanceStreamsWithViewerCounts } from "@/lib/api";

interface MatchCardProps {
    match: ParsedMatch;
    showViewerCount?: boolean;
}

export function MatchCard({ match, showViewerCount = true }: MatchCardProps) {
    const [totalViewers, setTotalViewers] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(true);

    const statusColor = getMatchStatusColor(match.status);
    const isLive = match.status === "live";

    useEffect(() => {
        const fetchViewerCounts = async () => {
            try {
                if (match.streams.length > 0) {
                    const enhancedStreams =
                        await enhanceStreamsWithViewerCounts(match.streams);
                    const total = enhancedStreams.reduce(
                        (sum, stream) => sum + (stream.viewer_count || 0),
                        0
                    );
                    setTotalViewers(total);
                }
            } catch (error) {
                console.error("Failed to fetch viewer counts:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (showViewerCount && isLive) {
            fetchViewerCounts();
        } else {
            setIsLoading(false);
        }
    }, [match.streams, showViewerCount, isLive]);

    return (
        <Link
            href={`/match/${match.id}`}
            className="block group w-full"
            aria-label={match.match_name}
            title={match.match_name}
        >
            <div className="relative overflow-hidden rounded-lg border bg-card transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20">
                {/* Live indicator bar */}
                {isLive && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-red-600 z-10"></div>
                )}

                {/* Viewer count badge */}
                {showViewerCount &&
                    isLive &&
                    totalViewers > 0 &&
                    !isLoading && (
                        <div className="absolute top-3 right-3 z-20">
                            <Badge
                                variant="secondary"
                                className="bg-black/70 text-white border-0 backdrop-blur-sm text-xs font-medium px-2 py-1"
                            >
                                <Eye className="h-3 w-3 mr-1" />
                                {totalViewers.toLocaleString()}
                            </Badge>
                        </div>
                    )}

                {/* Status badge */}
                <div className="absolute top-3 left-3 z-20">
                    <Badge className={statusColor}>
                        {isLive && (
                            <span className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse" />
                        )}
                        {match.status.toUpperCase()}
                    </Badge>
                </div>

                {/* Cover image */}
                <div className="relative aspect-video overflow-hidden">
                    <Image
                        src={`https://adstrim.live/static/posters/${match.match_id}.png`}
                        alt={match.match_name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>

                {/* Content */}
                <div className="p-4">
                    <div className="space-y-2">
                        {/* Tournament and sport */}
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                                {match.tournament}
                            </span>
                            <Badge variant="outline" className="text-xs">
                                {match.sport}
                            </Badge>
                        </div>

                        {/* Match title */}
                        <h3
                            className="font-semibold text-base w-full leading-tight line-clamp-2 group-hover:text-primary transition-colors overflow-ellipsis
                        "
                        >
                            {match.match_name}
                        </h3>

                        {/* Metadata */}
                        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                            <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>
                                    {match.start_date.toLocaleDateString(
                                        "en-GB",
                                        {
                                            weekday: "short",
                                            day: "2-digit",
                                            month: "2-digit",
                                        }
                                    )}{" "}
                                    •{" "}
                                    {match.start_date.toLocaleTimeString(
                                        "en-GB",
                                        {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        }
                                    )}
                                </span>
                            </div>

                            {match.streams.length > 0 && (
                                <div className="flex items-center gap-1">
                                    <Users className="h-3 w-3" />
                                    <span>
                                        {match.streams.length} stream
                                        {match.streams.length !== 1 ? "s" : ""}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}
