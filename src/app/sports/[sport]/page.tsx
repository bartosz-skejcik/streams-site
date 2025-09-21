import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchMatchesBySport } from "@/lib/api";
import { MatchesGrid } from "@/components/ui/matches-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface SportPageProps {
    params: Promise<{ sport: string }>;
}

const sportMapping: Record<string, string> = {
    football: "Football",
    "american-football": "American Football",
    basketball: "Basketball",
    "ice-hockey": "Ice Hockey",
    tennis: "Tennis",
    baseball: "Baseball",
    volleyball: "Volleyball",
    rugby: "Rugby",
    handball: "Handball",
    darts: "Darts",
    snooker: "Snooker",
    motorsport: "Motorsport",
};

async function SportMatches({ sport }: { sport: string }) {
    try {
        const matches = await fetchMatchesBySport(sport);

        return (
            <MatchesGrid
                matches={matches}
                title={`${sport} Matches`}
                showViewerCount={true}
                emptyMessage={`No ${sport.toLowerCase()} matches available at the moment`}
            />
        );
    } catch (error) {
        console.error("Failed to fetch sport matches:", error);
        notFound();
    }
}

function LoadingSkeleton() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 space-y-2">
                                    <div className="flex gap-2">
                                        <Skeleton className="h-5 w-16" />
                                        <Skeleton className="h-5 w-20" />
                                    </div>
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </div>
                                <Skeleton className="h-16 w-16 rounded-lg" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div className="flex gap-4">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                                <Skeleton className="h-8 w-24" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default async function SportPage({ params }: SportPageProps) {
    const { sport: sportSlug } = await params;
    const sport = sportMapping[sportSlug];

    if (!sport) {
        notFound();
    }

    return (
        <div className="container mx-auto p-6">
            <Suspense fallback={<LoadingSkeleton />}>
                <SportMatches sport={sport} />
            </Suspense>
        </div>
    );
}
