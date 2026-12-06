// NASA archived legacy api.nasa.gov/planetary/apod on Dec 1, 2026.
// New official endpoint uses YYMMDD path segments (no API key required).
const API_KEY = "cDtH9WTJQHLTMgdhdGmPC7bqRFknDwzmp8dkdGPH";
const BASE_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";

const currentImageContainer = document.getElementById("current-image-container");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchHistoryList = document.getElementById("search-history");

// Restrict date picker so users cannot select future dates
const today = new Date().toISOString().split("T")[0];
searchInput.max = today;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

// Convert YYYY-MM-DD to YYMMDD for NASA's apod-basic endpoint
function toYyMmDd(dateStr) {
  return dateStr.replace(/-/g, "").slice(2);
}

// Helper to render APOD data (handles images, videos, and iframes)
function renderImageData(data, headingText) {
  const safeHeading = escapeHtml(headingText);
  const safeTitle = escapeHtml(data.title);
  const safeExplanation = escapeHtml(data.explanation);
  const isVideo = data.media_type === "video" || data.media_type === "iframe";
  const mediaUrl = isVideo ? (data.url || data.hdurl) : (data.hdurl || data.url);

  const mediaMarkup = isVideo
    ? `<iframe class="apod-media" src="${mediaUrl}" title="${safeTitle}" allowfullscreen></iframe>`
    : `<img class="apod-media" src="${mediaUrl}" alt="${safeTitle}" />`;

  currentImageContainer.innerHTML = `
    <h1>${safeHeading}</h1>
    ${mediaMarkup}
    <h2>${safeTitle}</h2>
    <p>${safeExplanation}</p>
  `;
}

// Helper to display loading or error states
function renderStatus(message, isError = false, onRetry = null) {
  currentImageContainer.innerHTML = `
    <p class="${isError ? "error-message" : "status-message"}">${escapeHtml(message)}</p>
  `;

  if (isError && typeof onRetry === "function") {
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "retry-btn";
    retryBtn.textContent = "Retry";
    retryBtn.addEventListener("click", onRetry);
    currentImageContainer.appendChild(retryBtn);
  }
}

// Helper to fetch APOD data with safe JSON parsing and retry for transient 5xx errors
async function fetchApodData(date, retries = 1) {
  const url = `${BASE_URL}/${encodeURIComponent(toYyMmDd(date))}`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url);
    const rawText = await response.text();
    let data = null;

    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }

    if (response.ok && data) {
      return data;
    }

    const isTransientServerError = response.status >= 500;
    if (isTransientServerError && attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      continue;
    }

    if (data && (data.message || data.msg)) {
      throw new Error(data.message || data.msg);
    }

    throw new Error(`Unable to load APOD for ${date} (HTTP ${response.status}).`);
  }
}

// 1. Fetch and display the current date's Picture of the Day on page load
async function getCurrentImageOfTheDay() {
  const currentDate = new Date().toISOString().split("T")[0];
  renderStatus("Loading NASA Picture of the Day...");

  try {
    const data = await fetchApodData(currentDate);
    renderImageData(data, "NASA Picture of the Day");
  } catch (error) {
    renderStatus(`Failed to load today's picture: ${error.message}`, true, getCurrentImageOfTheDay);
  }
}

// 2. Fetch and display the Picture of the Day for a selected date
async function getImageOfTheDay(date) {
  if (!date) return;

  renderStatus(`Loading picture for ${date}...`);

  try {
    const data = await fetchApodData(date);
    renderImageData(data, `Picture On ${date}`);
    saveSearch(date);
    addSearchToHistory();
  } catch (error) {
    renderStatus(`Failed to load picture for ${date}: ${error.message}`, true, () => getImageOfTheDay(date));
  }
}

// 3. Save a searched date to local storage as an array (avoiding duplicates)
function saveSearch(date) {
  const searches = JSON.parse(localStorage.getItem("searches")) || [];

  if (!searches.includes(date)) {
    searches.push(date);
    localStorage.setItem("searches", JSON.stringify(searches));
  }
}

// 4. Render saved searches from local storage and attach click handlers
function addSearchToHistory() {
  const searches = JSON.parse(localStorage.getItem("searches")) || [];
  searchHistoryList.innerHTML = "";

  if (searches.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No previous searches yet.";
    emptyItem.className = "empty-history";
    searchHistoryList.appendChild(emptyItem);
    return;
  }

  searches.forEach((date) => {
    const listItem = document.createElement("li");
    listItem.textContent = date;
    listItem.addEventListener("click", () => {
      searchInput.value = date;
      getImageOfTheDay(date);
    });
    searchHistoryList.appendChild(listItem);
  });
}

// Handle form submission
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedDate = searchInput.value;
  if (selectedDate) {
    getImageOfTheDay(selectedDate);
  }
});

// Initialize page on load
document.addEventListener("DOMContentLoaded", () => {
  getCurrentImageOfTheDay();
  addSearchToHistory();
});
