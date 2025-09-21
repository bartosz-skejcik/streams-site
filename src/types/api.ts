/**
 * Stream interface representing a single stream URL for a match
 */
export interface Stream {
    id: string;
    url: string;
    viewer_count?: number;
    country?: string;
    quality?: string;
}

/**
 * Match status enum for better type safety
 */
export type MatchStatus = "scheduled" | "live" | "ended";

/**
 * Available sports in the API
 */
export type Sport =
    | "Football"
    | "American Football"
    | "Basketball"
    | "Ice Hockey"
    | "Tennis"
    | "Baseball"
    | "Volleyball"
    | "Rugby"
    | "Handball"
    | "Darts"
    | "Snooker"
    | "Motorsport";

/**
 * Match interface representing a sports match
 */
export interface Match {
    id: number;
    match_name: string;
    match_id: string;
    start_timestamp: number;
    sport: Sport;
    tournament: string;
    status: MatchStatus;
    img_url: string;
    stream_urls: string; // JSON string that needs to be parsed to Stream[]
}

/**
 * Parsed match interface with properly typed stream URLs
 */
export interface ParsedMatch extends Omit<Match, "stream_urls"> {
    streams: Stream[];
    start_date: Date;
}

/**
 * Matches response interface - API returns array directly
 */
export type MatchesResponse = Match[];

/**
 * Stream viewer count interface
 */
export interface StreamViewerCount {
    id?: string;
    match_id?: string;
    viewer_count: number;
}

/**
 * Viewer count interface for individual stream counts
 */
export interface ViewerCount {
    id: string;
    viewer_count: number;
    match_id?: string;
}

/**
 * Stream counts response interface
 */
export interface StreamCountsResponse {
    value: StreamViewerCount[];
    Count: number;
}

/**
 * API configuration constants
 */
export const API_BASE_URL = "https://adstrim.live/api";

/**
 * API endpoints
 */
export const API_ENDPOINTS = {
    MATCHES_UPCOMING: "/matches/upcoming",
    MATCHES_BY_DATE: "/matches",
    MATCH_DETAIL: "/match",
    STREAM_COUNTS: "/streams/count",
} as const;

/**
 * Utility function to parse stream URLs from JSON string
 */
export function parseStreamUrls(streamUrlsJson: string): Stream[] {
    try {
        return JSON.parse(streamUrlsJson) as Stream[];
    } catch (error) {
        console.error("Failed to parse stream URLs:", error);
        return [];
    }
}

/**
 * Utility function to convert Match to ParsedMatch
 */
export function parseMatch(match: Match): ParsedMatch {
    return {
        ...match,
        streams: parseStreamUrls(match.stream_urls),
        start_date: new Date(match.start_timestamp * 1000),
    };
}

/**
 * Format timestamp to readable date string
 */
export function formatMatchDate(timestamp: number): string {
    return new Date(timestamp * 1000).toLocaleString();
}

/**
 * Check if a match is currently live
 */
export function isMatchLive(match: Match): boolean {
    return match.status === "live";
}

/**
 * Check if a match is upcoming
 */
export function isMatchUpcoming(match: Match): boolean {
    return match.status === "scheduled";
}

/**
 * Check if a match has ended
 */
export function isMatchEnded(match: Match): boolean {
    return match.status === "ended";
}

/**
 * Get match status color for UI
 */
export function getMatchStatusColor(status: MatchStatus): string {
    switch (status) {
        case "live":
            return "bg-red-500 text-white";
        case "scheduled":
            return "bg-blue-500 text-white";
        case "ended":
            return "bg-gray-500 text-white";
        default:
            return "bg-gray-500 text-white";
    }
}

/**
 * Filter matches by sport
 */
export function filterMatchesBySport(matches: Match[], sport: Sport): Match[] {
    return matches.filter((match) => match.sport === sport);
}

/**
 * Get unique sports from matches array
 */
export function getUniqueSports(matches: Match[]): Sport[] {
    const sports = matches.map((match) => match.sport);
    return Array.from(new Set(sports));
}
