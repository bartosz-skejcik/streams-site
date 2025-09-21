/**
 * Country code to flag emoji mapping
 * Maps common country codes/names to their respective flag emojis
 */
const countryFlags: Record<string, string> = {
    // Common country codes
    US: "🇺🇸",
    USA: "🇺🇸",
    UK: "🇬🇧",
    GB: "🇬🇧",
    CA: "🇨🇦",
    DE: "🇩🇪",
    FR: "🇫🇷",
    ES: "🇪🇸",
    IT: "🇮🇹",
    NL: "🇳🇱",
    BR: "🇧🇷",
    AR: "🇦🇷",
    MX: "🇲🇽",
    AU: "🇦🇺",
    JP: "🇯🇵",
    KR: "🇰🇷",
    CN: "🇨🇳",
    IN: "🇮🇳",
    RU: "🇷🇺",
    PL: "🇵🇱",
    TR: "🇹🇷",
    GR: "🇬🇷",
    PT: "🇵🇹",
    SE: "🇸🇪",
    NO: "🇳🇴",
    DK: "🇩🇰",
    FI: "🇫🇮",
    BE: "🇧🇪",
    CH: "🇨🇭",
    AT: "🇦🇹",
    CZ: "🇨🇿",
    HU: "🇭🇺",
    RO: "🇷🇴",
    BG: "🇧🇬",
    HR: "🇭🇷",
    RS: "🇷🇸",
    SK: "🇸🇰",
    SI: "🇸🇮",
    LT: "🇱🇹",
    LV: "🇱🇻",
    EE: "🇪🇪",
    IE: "🇮🇪",
    IS: "🇮🇸",
    MT: "🇲🇹",
    CY: "🇨🇾",

    // Common country names (normalized)
    "united states": "🇺🇸",
    "united kingdom": "🇬🇧",
    canada: "🇨🇦",
    germany: "🇩🇪",
    france: "🇫🇷",
    spain: "🇪🇸",
    italy: "🇮🇹",
    netherlands: "🇳🇱",
    brazil: "🇧🇷",
    argentina: "🇦🇷",
    mexico: "🇲🇽",
    australia: "🇦🇺",
    japan: "🇯🇵",
    "south korea": "🇰🇷",
    china: "🇨🇳",
    india: "🇮🇳",
    russia: "🇷🇺",
    poland: "🇵🇱",
    turkey: "🇹🇷",
    greece: "🇬🇷",
    portugal: "🇵🇹",
    sweden: "🇸🇪",
    norway: "🇳🇴",
    denmark: "🇩🇰",
    finland: "🇫🇮",
    belgium: "🇧🇪",
    switzerland: "🇨🇭",
    austria: "🇦🇹",
    "czech republic": "🇨🇿",
    hungary: "🇭🇺",
    romania: "🇷🇴",
    bulgaria: "🇧🇬",
    croatia: "🇭🇷",
    serbia: "🇷🇸",
    slovakia: "🇸🇰",
    slovenia: "🇸🇮",
    lithuania: "🇱🇹",
    latvia: "🇱🇻",
    estonia: "🇪🇪",
    ireland: "🇮🇪",
    iceland: "🇮🇸",
    malta: "🇲🇹",
    cyprus: "🇨🇾",
};

/**
 * Get the flag emoji for a given country code or name
 * @param country - The country code or name
 * @returns The flag emoji or a default globe emoji if not found
 */
export function getCountryFlag(country?: string): string {
    if (!country) return "🌍";

    // Normalize the country string
    const normalizedCountry = country.toLowerCase().trim();

    // Try exact match with uppercase first
    if (countryFlags[country.toUpperCase()]) {
        return countryFlags[country.toUpperCase()];
    }

    // Try normalized exact match
    if (countryFlags[normalizedCountry]) {
        return countryFlags[normalizedCountry];
    }

    // For partial matches, only check for common variations
    if (
        normalizedCountry.includes("united states") ||
        normalizedCountry.includes("america")
    ) {
        return countryFlags["US"];
    }
    if (
        normalizedCountry.includes("united kingdom") ||
        normalizedCountry.includes("britain")
    ) {
        return countryFlags["UK"];
    }
    if (normalizedCountry.includes("south korea")) {
        return countryFlags["KR"];
    }

    // Default to globe emoji if no match found
    return "🌍";
}

/**
 * Get a readable country name with flag emoji
 * @param country - The country code or name
 * @returns Formatted string with flag and country name
 */
export function getCountryWithFlag(country?: string): string {
    if (!country) return "🌍 Unknown";

    const flag = getCountryFlag(country);
    return `${flag} ${country}`;
}
