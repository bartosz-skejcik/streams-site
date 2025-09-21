import { describe, it, expect } from "vitest";
import { getCountryFlag, getCountryWithFlag } from "@/lib/country-flags";

describe("Country Flags Utility", () => {
    describe("getCountryFlag", () => {
        it("should return correct flag for country codes", () => {
            expect(getCountryFlag("US")).toBe("🇺🇸");
            expect(getCountryFlag("UK")).toBe("🇬🇧");
            expect(getCountryFlag("DE")).toBe("🇩🇪");
        });

        it("should return correct flag for country names", () => {
            expect(getCountryFlag("united states")).toBe("🇺🇸");
            expect(getCountryFlag("germany")).toBe("🇩🇪");
        });

        it("should be case insensitive", () => {
            expect(getCountryFlag("us")).toBe("🇺🇸");
            expect(getCountryFlag("USA")).toBe("🇺🇸");
        });

        it("should return globe emoji for unknown countries", () => {
            expect(getCountryFlag("unknown")).toBe("🌍");
            expect(getCountryFlag("")).toBe("🌍");
            expect(getCountryFlag(undefined)).toBe("🌍");
        });
    });

    describe("getCountryWithFlag", () => {
        it("should return country name with flag", () => {
            expect(getCountryWithFlag("US")).toBe("🇺🇸 US");
            expect(getCountryWithFlag("germany")).toBe("🇩🇪 germany");
        });

        it("should handle unknown countries", () => {
            expect(getCountryWithFlag("unknown")).toBe("🌍 unknown");
            expect(getCountryWithFlag(undefined)).toBe("🌍 Unknown");
        });
    });
});
