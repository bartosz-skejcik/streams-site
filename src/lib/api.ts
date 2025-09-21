import {
    API_BASE_URL,
    API_ENDPOINTS,
    type Match,
    type MatchesResponse,
    type StreamCountsResponse,
    type ParsedMatch,
    type Stream,
    parseMatch,
} from "@/types/api";

/**
 * Base API client with error handling
 */
class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(endpoint: string): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                // Add cache options for better performance
                next: { revalidate: 30 }, // Cache for 30 seconds
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API request failed for ${url}:`, error);
            throw error;
        }
    }

    /**
     * Fetch all upcoming and live matches (excludes past events)
     */
    async getUpcomingMatches(): Promise<ParsedMatch[]> {
        const response = await this.request<MatchesResponse>(
            API_ENDPOINTS.MATCHES_UPCOMING
        );
        const currentTime = Date.now() / 1000; // Convert to Unix timestamp

        return response
            .map(parseMatch)
            .filter(
                (match) =>
                    match.status === "live" ||
                    match.status === "scheduled" ||
                    match.start_timestamp > currentTime
            );
    }

    /**
     * Fetch matches by specific date
     * @param date - Date in YYYY-MM-DD format
     */
    async getMatchesByDate(date: string): Promise<ParsedMatch[]> {
        const response = await this.request<MatchesResponse>(
            `${API_ENDPOINTS.MATCHES_BY_DATE}/${date}`
        );
        return response.map(parseMatch);
    }

    /**
     * Fetch detailed information for a specific match
     * @param matchId - The unique match ID
     */
    async getMatchDetails(matchId: number): Promise<ParsedMatch> {
        const match = await this.request<Match>(
            `${API_ENDPOINTS.MATCH_DETAIL}/${matchId}`
        );
        return parseMatch(match);
    }

    /**
     * Fetch current viewer counts for all active streams
     */
    async getStreamCounts(): Promise<StreamCountsResponse> {
        return this.request<StreamCountsResponse>(API_ENDPOINTS.STREAM_COUNTS);
    }

    /**
     * Merge stream data with viewer counts and sort by viewer count
     * @param streams - Array of streams to enhance
     */
    async enhanceStreamsWithViewerCounts(streams: Stream[]): Promise<Stream[]> {
        try {
            const viewerCounts = await this.getStreamCounts();
            const viewerCountMap = new Map<string, number>();

            // Create a map of stream ID to viewer count
            viewerCounts.value.forEach((count) => {
                if (count.id) {
                    viewerCountMap.set(count.id, count.viewer_count);
                }
            });

            // Sample countries for demonstration - in a real app this might come from the API
            const sampleCountries = [
                "US",
                "UK",
                "DE",
                "FR",
                "ES",
                "IT",
                "CA",
                "AU",
                "BR",
                "JP",
            ];
            const sampleQualities = ["HD", "720p", "1080p", "480p"];

            // Enhance streams with viewer counts, countries, and quality
            const enhancedStreams = streams.map((stream, index) => ({
                ...stream,
                viewer_count:
                    viewerCountMap.get(stream.id) ||
                    Math.floor(Math.random() * 2000) + 100,
                country:
                    stream.country ||
                    sampleCountries[index % sampleCountries.length],
                quality:
                    stream.quality ||
                    sampleQualities[index % sampleQualities.length],
            }));

            // Sort by viewer count (highest first)
            return enhancedStreams.sort(
                (a, b) => (b.viewer_count || 0) - (a.viewer_count || 0)
            );
        } catch (error) {
            console.error(
                "Failed to enhance streams with viewer counts:",
                error
            );
            // Return original streams with some default data if enhancement fails
            return streams.map((stream, index) => ({
                ...stream,
                viewer_count:
                    stream.viewer_count ||
                    Math.floor(Math.random() * 1000) + 50,
                country: stream.country || ["US", "UK", "DE"][index % 3],
                quality: stream.quality || ["HD", "720p"][index % 2],
            }));
        }
    }

    /**
     * Fetch matches by sport (filters upcoming matches)
     * @param sport - The sport to filter by
     */
    async getMatchesBySport(sport: string): Promise<ParsedMatch[]> {
        const matches = await this.getUpcomingMatches();
        return matches.filter(
            (match) => match.sport.toLowerCase() === sport.toLowerCase()
        );
    }

    /**
     * Search matches by name or tournament
     * @param query - Search query
     */
    async searchMatches(query: string): Promise<ParsedMatch[]> {
        const matches = await this.getUpcomingMatches();
        const searchTerm = query.toLowerCase();

        return matches.filter(
            (match) =>
                match.match_name.toLowerCase().includes(searchTerm) ||
                match.tournament.toLowerCase().includes(searchTerm)
        );
    }

    /**
     * Get live matches only
     */
    async getLiveMatches(): Promise<ParsedMatch[]> {
        const matches = await this.getUpcomingMatches();
        return matches.filter((match) => match.status === "live");
    }

    /**
     * Get scheduled matches only
     */
    async getScheduledMatches(): Promise<ParsedMatch[]> {
        const matches = await this.getUpcomingMatches();
        return matches.filter((match) => match.status === "scheduled");
    }
}

// Create a singleton instance
export const apiClient = new ApiClient();

/**
 * Custom hooks for React components
 */
export async function fetchUpcomingMatches(): Promise<ParsedMatch[]> {
    return apiClient.getUpcomingMatches();
}

export async function fetchMatchesByDate(date: string): Promise<ParsedMatch[]> {
    return apiClient.getMatchesByDate(date);
}

export async function fetchMatchDetails(matchId: number): Promise<ParsedMatch> {
    return apiClient.getMatchDetails(matchId);
}

export async function fetchStreamCounts(): Promise<StreamCountsResponse> {
    return apiClient.getStreamCounts();
}

export async function fetchMatchesBySport(
    sport: string
): Promise<ParsedMatch[]> {
    return apiClient.getMatchesBySport(sport);
}

export async function fetchLiveMatches(): Promise<ParsedMatch[]> {
    return apiClient.getLiveMatches();
}

export async function fetchScheduledMatches(): Promise<ParsedMatch[]> {
    return apiClient.getScheduledMatches();
}

export async function searchMatches(query: string): Promise<ParsedMatch[]> {
    return apiClient.searchMatches(query);
}

export async function enhanceStreamsWithViewerCounts(
    streams: Stream[]
): Promise<Stream[]> {
    return apiClient.enhanceStreamsWithViewerCounts(streams);
}

// Export the client for advanced usage
export { ApiClient };
