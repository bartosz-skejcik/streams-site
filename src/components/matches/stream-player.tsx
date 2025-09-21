"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Play, Monitor, Users, Globe } from "lucide-react";
import { type Stream } from "@/types/api";

interface StreamPlayerProps {
    stream: Stream | null;
    match: {
        match_name: string;
        tournament: string;
    };
    onStreamError?: (streamId: string) => void;
}

export function StreamPlayer({
    stream,
    match,
    onStreamError,
}: StreamPlayerProps) {
    const [hasError, setHasError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const handleIframeError = () => {
        setHasError(true);
        setIsLoading(false);
        if (stream && onStreamError) {
            onStreamError(stream.id);
        }
    };

    const handleIframeLoad = () => {
        setIsLoading(false);
        setHasError(false);
    };

    const resetPlayer = () => {
        setHasError(false);
        setIsLoading(true);
    };

    if (!stream) {
        return (
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        Stream Player
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Play className="h-12 w-12 mb-4 opacity-50" />
                        <p className="text-lg font-medium">
                            No stream selected
                        </p>
                        <p className="text-sm">
                            Select a stream from the list to start watching
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Monitor className="h-5 w-5" />
                        <span>Live Stream</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {stream.viewer_count !== undefined && (
                            <div className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                <span>
                                    {stream.viewer_count.toLocaleString()}{" "}
                                    viewers
                                </span>
                            </div>
                        )}
                        {stream.country && (
                            <div className="flex items-center gap-1">
                                <Globe className="h-4 w-4" />
                                <span>{stream.country}</span>
                            </div>
                        )}
                        {stream.quality && (
                            <div className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                                {stream.quality}
                            </div>
                        )}
                    </div>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                    {match.match_name} • {match.tournament}
                </p>
            </CardHeader>
            <CardContent>
                <div
                    className="relative w-full"
                    style={{ paddingBottom: "56.25%" }}
                >
                    {hasError ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <Alert className="max-w-md">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertDescription>
                                    Failed to load stream. The stream might be
                                    offline or there could be a connection
                                    issue.
                                </AlertDescription>
                            </Alert>
                            <Button
                                onClick={resetPlayer}
                                variant="outline"
                                className="mt-4"
                            >
                                Try Again
                            </Button>
                        </div>
                    ) : (
                        <>
                            {isLoading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded-lg">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                        <p className="text-sm text-muted-foreground">
                                            Loading stream...
                                        </p>
                                    </div>
                                </div>
                            )}
                            <iframe
                                src={stream.url}
                                className="absolute inset-0 w-full h-full rounded-lg border"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                onLoad={handleIframeLoad}
                                onError={handleIframeError}
                                title={`${match.match_name} - Stream ${stream.id}`}
                            />
                        </>
                    )}
                </div>

                <div className="mt-4 text-xs text-muted-foreground">
                    <p>Stream ID: {stream.id}</p>
                    {stream.quality && <p>Quality: {stream.quality}</p>}
                    <p className="mt-1">
                        Having issues? Try selecting a different stream or
                        refresh the page.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
