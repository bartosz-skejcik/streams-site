# API Documentation

Welcome to the official Streamed API documentation. Our REST API provides access to sports matches, live streams, and related data in JSON format.

## Quick Start

The API is free to use with no authentication required. Here's how to get started:

1.  Browse matches to find available sports events
2.  Get streams for a specific match
3.  Explore sports to filter matches by category
4.  Access team and event images for visual content

## Basic Usage Example

    // Example: Fetch all Football matches
    fetch(`${apiHost}/api/matches/football`)
      .then(response => response.json())
      .then(matches => {
        console.log(matches);
        // Find the first match with a stream and access its URL
        if (matches.length > 0) {
          const match = matches[0];
          try {
            const streams = JSON.parse(match.stream_urls);
            if (streams.length > 0) {
              const streamUrl = streams[0].url;
              console.log('Stream URL:', streamUrl);
            }
          } catch (e) {
            console.error('Failed to parse streams:', e);
          }
        }
      })
      .catch(error => console.error('Error fetching matches:', error));

## Endpoints

### Upcoming Matches

GET https://adstrim.live/api/matches/upcoming

Fetches a list of all upcoming and currently live sports matches. Data is filtered to exclude matches that have already finished.

### Matches by Date

GET https://adstrim.live/api/matches/{date}

Retrieves a list of all matches that took place on a specific date.

#### Parameters

{date}: The date in YYYY-MM-DD format (e.g., 2025-08-21).

### Match Details

GET https://adstrim.live/api/match/{id}

Fetches detailed information for a specific match, including all available streams.

#### Parameters

{id}: The unique match ID.

### Stream Viewer Counts

GET https://adstrim.live/api/streams/count

Provides a list of active streams with their current viewer counts.

#### Example Response

                  `[   {     "id": "d2994f81-1440-4725-817b-6a306e2c06f9",     "viewer_count": 1234   },   {     "id": "53de53f9-9862-4a33-93ac-e9596bbaec87",     "viewer_count": 567   } ]`
