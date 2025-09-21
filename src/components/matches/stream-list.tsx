"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Monitor, Signal, ExternalLink } from "lucide-react";
import { type Stream } from "@/types/api";
import { enhanceStreamsWithViewerCounts } from "@/lib/api";
import { getCountryFlag } from "@/lib/country-flags";

interface StreamListProps {
    streams: Stream[];
    selectedStreamId: string | null;
    onStreamSelect: (stream: Stream) => void;
    isLoading?: boolean;
}

export function StreamList({
    streams,
    selectedStreamId,
    onStreamSelect,
    isLoading = false,
}: StreamListProps) {
    const [enhancedStreams, setEnhancedStreams] = useState<Stream[]>(streams);
    const [isEnhancing, setIsEnhancing] = useState(false);

    // Enhance streams with viewer counts on component mount
    useEffect(() => {
        const enhanceStreams = async () => {
            if (streams.length === 0) return;

            setIsEnhancing(true);
            try {
                console.log("Original streams:", streams);
                const enhanced = await enhanceStreamsWithViewerCounts(streams);
                console.log("Enhanced streams:", enhanced);
                setEnhancedStreams(enhanced);
            } catch (error) {
                console.error("Failed to enhance streams:", error);
                setEnhancedStreams(streams);
            } finally {
                setIsEnhancing(false);
            }
        };

        enhanceStreams();
    }, [streams]);

    const getQualityBadgeColor = (quality?: string) => {
        if (!quality) return "secondary";
        const q = quality.toLowerCase();
        if (q.includes("hd") || q.includes("1080p")) return "default";
        if (q.includes("720p")) return "secondary";
        return "outline";
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        Available Streams
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-32">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (enhancedStreams.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        Available Streams
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                        <Signal className="h-8 w-8 mb-2 opacity-50" />
                        <p>No streams available</p>
                        <p className="text-sm">
                            Check back later or try refreshing
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        <span>Available Streams</span>
                    </div>
                    <Badge variant="secondary">
                        {enhancedStreams.length} stream
                        {enhancedStreams.length !== 1 ? "s" : ""}
                    </Badge>
                </CardTitle>
                {isEnhancing && (
                    <p className="text-sm text-muted-foreground">
                        Loading viewer counts...
                    </p>
                )}
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {enhancedStreams.map((stream, index) => (
                        <div
                            key={stream.id}
                            className={`
                relative rounded-lg border transition-all duration-200 hover:shadow-md overflow-hidden
                ${
                    selectedStreamId === stream.id
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border hover:border-primary/50"
                }
              `}
                            onClick={() => onStreamSelect(stream)}
                        >
                            {/* Header with stream info */}
                            <div className="p-3 border-b bg-muted/30">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                                            {index + 1}
                                        </div>
                                        <span className="font-semibold text-sm">
                                            Stream {stream.id}
                                        </span>
                                        {selectedStreamId === stream.id && (
                                            <Badge
                                                variant="default"
                                                className="text-xs px-2 py-0"
                                            >
                                                ● LIVE
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Viewer count - prominently displayed */}
                                    {stream.viewer_count !== undefined && (
                                        <div className="flex items-center gap-1 bg-background rounded-md px-2 py-1">
                                            <Users className="h-3 w-3 text-blue-500" />
                                            <span className="font-bold text-sm text-blue-600">
                                                {stream.viewer_count.toLocaleString()}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                viewers
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Content area */}
                            <div className="p-3">
                                <div className="flex items-center justify-between">
                                    {/* Left side - Country and Quality */}
                                    <div className="flex items-center gap-3 text-sm">
                                        {/* Country with flag */}
                                        {stream.country ? (
                                            <div className="flex items-center gap-1.5 bg-muted rounded-md px-2 py-1">
                                                <span className="text-base">
                                                    {getCountryFlag(
                                                        stream.country
                                                    )}
                                                </span>
                                                <span className="font-medium">
                                                    {stream.country}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 bg-muted rounded-md px-2 py-1">
                                                <span className="text-base">
                                                    🌍
                                                </span>
                                                <span className="font-medium text-muted-foreground">
                                                    Unknown
                                                </span>
                                            </div>
                                        )}

                                        {/* Quality badge */}
                                        {stream.quality && (
                                            <Badge
                                                variant={getQualityBadgeColor(
                                                    stream.quality
                                                )}
                                                className="text-xs font-medium"
                                            >
                                                {stream.quality}
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Right side - Action buttons */}
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant={
                                                selectedStreamId === stream.id
                                                    ? "default"
                                                    : "outline"
                                            }
                                            size="sm"
                                            className="text-xs"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onStreamSelect(stream);
                                            }}
                                        >
                                            {selectedStreamId === stream.id
                                                ? "Playing"
                                                : "Watch"}
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-xs h-8 w-8 p-0"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                window.open(
                                                    stream.url,
                                                    "_blank"
                                                );
                                            }}
                                            title="Open in new tab"
                                        >
                                            <ExternalLink className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Active indicator */}
                            {selectedStreamId === stream.id && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-4 p-3 bg-muted/30 rounded-lg text-xs text-muted-foreground">
                    <div className="flex items-center justify-between">
                        <span>📊 Sorted by viewer count (highest first)</span>
                        <span>
                            💡 Click to watch or use ↗ to open in new tab
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
