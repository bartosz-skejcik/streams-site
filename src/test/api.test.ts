import { describe, it, expect } from "vitest";
import {
    parseStreamUrls,
    parseMatch,
    formatMatchDate,
    isMatchLive,
    isMatchUpcoming,
    isMatchEnded,
    getMatchStatusColor,
    filterMatchesBySport,
    getUniqueSports,
    type Match,
    type Sport,
} from "@/types/api";

describe("API Utilities", () => {
    const mockMatch: Match = {
        id: 329449,
        match_name: "Barcelona vs. Getafe",
        match_id: "Cdi2GOoo",
        start_timestamp: 1758481200,
        sport: "Football" as Sport,
        tournament: "LaLiga",
        status: "live",
        img_url: "posters/generated/Cdi2GOoo.png",
        stream_urls:
            '[{"id":"27","url":"https://strumyk.net/embed/574"},{"id":"1529","url":"https://strumyk.net/vip/65"}]',
    };

    describe("parseStreamUrls", () => {
        it("should parse valid JSON stream URLs", () => {
            const streamJson =
                '[{"id":"27","url":"https://example.com/stream1"},{"id":"28","url":"https://example.com/stream2"}]';
            const result = parseStreamUrls(streamJson);

            expect(result).toHaveLength(2);
            expect(result[0]).toEqual({
                id: "27",
                url: "https://example.com/stream1",
            });
            expect(result[1]).toEqual({
                id: "28",
                url: "https://example.com/stream2",
            });
        });

        it("should return empty array for invalid JSON", () => {
            const invalidJson = "invalid json";
            const result = parseStreamUrls(invalidJson);

            expect(result).toEqual([]);
        });

        it("should return empty array for empty string", () => {
            const result = parseStreamUrls("");

            expect(result).toEqual([]);
        });
    });

    describe("parseMatch", () => {
        it("should convert Match to ParsedMatch with streams and date", () => {
            const result = parseMatch(mockMatch);

            expect(result.streams).toHaveLength(2);
            expect(result.streams[0].id).toBe("27");
            expect(result.streams[0].url).toBe("https://strumyk.net/embed/574");
            expect(result.start_date).toBeInstanceOf(Date);
            expect(result.start_date.getTime()).toBe(
                mockMatch.start_timestamp * 1000
            );
        });
    });

    describe("formatMatchDate", () => {
        it("should format timestamp to readable date", () => {
            const timestamp = 1758481200; // Example timestamp
            const result = formatMatchDate(timestamp);

            expect(typeof result).toBe("string");
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe("Match status utilities", () => {
        it("should correctly identify live matches", () => {
            expect(isMatchLive({ ...mockMatch, status: "live" })).toBe(true);
            expect(isMatchLive({ ...mockMatch, status: "scheduled" })).toBe(
                false
            );
            expect(isMatchLive({ ...mockMatch, status: "ended" })).toBe(false);
        });

        it("should correctly identify upcoming matches", () => {
            expect(isMatchUpcoming({ ...mockMatch, status: "scheduled" })).toBe(
                true
            );
            expect(isMatchUpcoming({ ...mockMatch, status: "live" })).toBe(
                false
            );
            expect(isMatchUpcoming({ ...mockMatch, status: "ended" })).toBe(
                false
            );
        });

        it("should correctly identify ended matches", () => {
            expect(isMatchEnded({ ...mockMatch, status: "ended" })).toBe(true);
            expect(isMatchEnded({ ...mockMatch, status: "live" })).toBe(false);
            expect(isMatchEnded({ ...mockMatch, status: "scheduled" })).toBe(
                false
            );
        });
    });

    describe("getMatchStatusColor", () => {
        it("should return correct colors for different statuses", () => {
            expect(getMatchStatusColor("live")).toContain("bg-red-500");
            expect(getMatchStatusColor("scheduled")).toContain("bg-blue-500");
            expect(getMatchStatusColor("ended")).toContain("bg-gray-500");
        });
    });

    describe("filterMatchesBySport", () => {
        const matches: Match[] = [
            { ...mockMatch, sport: "Football" as Sport },
            { ...mockMatch, id: 2, sport: "Basketball" as Sport },
            { ...mockMatch, id: 3, sport: "Football" as Sport },
        ];

        it("should filter matches by sport correctly", () => {
            const footballMatches = filterMatchesBySport(
                matches,
                "Football" as Sport
            );

            expect(footballMatches).toHaveLength(2);
            expect(
                footballMatches.every((match) => match.sport === "Football")
            ).toBe(true);
        });

        it("should return empty array for non-existent sport", () => {
            const tennisMatches = filterMatchesBySport(
                matches,
                "Tennis" as Sport
            );

            expect(tennisMatches).toHaveLength(0);
        });
    });

    describe("getUniqueSports", () => {
        const matches: Match[] = [
            { ...mockMatch, sport: "Football" as Sport },
            { ...mockMatch, id: 2, sport: "Basketball" as Sport },
            { ...mockMatch, id: 3, sport: "Football" as Sport },
            { ...mockMatch, id: 4, sport: "Tennis" as Sport },
        ];

        it("should return unique sports from matches array", () => {
            const uniqueSports = getUniqueSports(matches);

            expect(uniqueSports).toHaveLength(3);
            expect(uniqueSports).toContain("Football");
            expect(uniqueSports).toContain("Basketball");
            expect(uniqueSports).toContain("Tennis");
        });

        it("should return empty array for empty matches", () => {
            const uniqueSports = getUniqueSports([]);

            expect(uniqueSports).toHaveLength(0);
        });
    });
});
