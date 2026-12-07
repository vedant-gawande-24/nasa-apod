# NASA Astronomy Picture of the Day (APOD)

A responsive web application that fetches and displays NASA's Astronomy Picture of the Day (APOD) for the current date or any historical date back to **June 16, 1995**, persists past searches in `localStorage`, and lets users revisit any previous search with a single click.

## Features

- **Automatic Daily Fetch:** Loads today's Astronomy Picture of the Day immediately on page load via `getCurrentImageOfTheDay()`.
- **Date Search:** Select any date between `1995-06-16` and today using the date picker form (`#search-form` / `#search-input`) to fetch and display that day's image or video via `getImageOfTheDay(date)`.
- **Persistent Search History:** Saves searched dates as a deduplicated array in `localStorage` (`saveSearch(date)`) and renders them inside `#search-history` (`addSearchToHistory()`). Clicking any saved date re-fetches and displays its APOD entry.
- **Image & Video Support:** Automatically renders high-resolution images (`hdurl`) or embedded `<iframe>` players for video APOD entries, with full-media links and attribution credits.
- **Resilient Error Handling:** Safely parses API responses, retries transient `5xx` server errors, and provides an inline **Retry** button if a request fails.
- **React Bits–Inspired Dark UI:** Includes a `<canvas>` Glitter Warp starfield tunnel, Eclipse corona backdrop, Decrypted scramble typography, dual-beam Electric Border, 3D Tilted media frame, Spectral Tiles, Custom Cursor, and a cursor-proximity Line Sidebar for `#search-history`.

## Project Structure

```text
nasa-apod-reactbits/
├── index.html   # Semantic HTML with required IDs (#current-image-container, #search-form, #search-input, #search-history)
├── styles.css   # Responsive dark-space styling, animations, and React Bits–inspired component effects
├── script.js    # NASA APOD API integration, localStorage persistence, and interactive UI effects
└── README.md    # Project documentation
```

## NASA APOD API Note

NASA archived the legacy `https://api.nasa.gov/planetary/apod` endpoint on **December 1, 2026**, and migrated APOD to the official WordPress JSON endpoint:

```text
https://science.nasa.gov/wp-json/wp/v2/apod-basic/{YYMMDD}
```

- Dates selected in `YYYY-MM-DD` format are automatically converted to `YYMMDD` (for example, `2026-12-04` -> `261204`).
- No API key is required for the `science.nasa.gov` endpoint, and `hdurl` is used for full-resolution images.

## Core Functions (`script.js`)

| Function | Description |
| :--- | :--- |
| `getCurrentImageOfTheDay()` | Fetches and displays the current date's APOD when the page loads. |
| `getImageOfTheDay(date)` | Fetches and displays the APOD for a user-selected date, saves it to `localStorage`, and refreshes the history list. |
| `saveSearch(date)` | Stores unique searched dates as an array under the `"searches"` key in `localStorage`. |
| `addSearchToHistory()` | Reads saved dates from `localStorage`, renders them as clickable `<li>` items inside `#search-history`, and re-fetches on click. |

## Getting Started

1. Download and extract the project archive (`nasa-apod-reactbits.zip`).
2. Open `index.html` directly in any modern browser, or serve the folder with IntelliJ IDEA, VS Code Live Server, or a local HTTP server:
   ```bash
   npx serve .
   ```
3. Browse today's image, select any date since **1995-06-16** in **Time Machine**, and click **Explore Date** to load and save it to **Previous Searches**.
