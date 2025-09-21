"use client";

import { MatchCard } from "@/components/ui/match-card";
import { type ParsedMatch } from "@/types/api";

interface MatchesGridProps {
    matches: ParsedMatch[];
    title?: string;
    showViewerCount?: boolean;
    emptyMessage?: string;
}

export function MatchesGrid({
    matches,
    title,
    showViewerCount = true,
    emptyMessage = "No matches found",
}: MatchesGridProps) {
    if (matches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="text-muted-foreground mb-2">
                    <svg
                        className="mx-auto h-12 w-12"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.071-2.33"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-foreground mb-1">
                    {emptyMessage}
                </h3>
                <p className="text-sm text-muted-foreground">
                    Check back later for new matches and events.
                </p>
            </div>
        );
    }

    return (
        <div>
            {title && (
                <div className="mb-6">
                    <h2 className="text-2xl font-bold tracking-tight">
                        {title}
                    </h2>
                    <p className="text-muted-foreground">
                        Showing {matches.length}{" "}
                        {matches.length === 1 ? "match" : "matches"}
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {matches.map((match) => (
                    <MatchCard
                        key={match.id}
                        match={match}
                        showViewerCount={showViewerCount}
                    />
                ))}
            </div>
        </div>
    );
}
