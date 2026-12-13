
/* =========================================
   CHANNEL LAUNCHER
   HYBRID DASHBOARD JAVASCRIPT
========================================= */


/* =========================================
   GET HTML ELEMENTS
========================================= */

const channelSearch = document.getElementById("channelSearch");
const searchResults = document.getElementById("searchResults");
const clearSearch = document.getElementById("clearSearch");

const categoryGrid = document.getElementById("categoryGrid");
const categoryTabs = document.getElementById("categoryTabs");

const channelGrid = document.getElementById("channelGrid");

const recentGrid = document.getElementById("recentGrid");
const favoriteGrid = document.getElementById("favoriteGrid");

const recentSection = document.getElementById("recentSection");
const favoriteSection = document.getElementById("favoriteSection");
const channelsSection = document.getElementById("channelsSection");

const channelHeading = document.getElementById("channelHeading");
const channelDescription = document.getElementById("channelDescription");
const channelCount = document.getElementById("channelCount");

const emptyChannels = document.getElementById("emptyChannels");

const randomButton = document.getElementById("randomButton");
const channelRandomButton = document.getElementById("channelRandomButton");

const clearRecentButton = document.getElementById("clearRecent");

const totalChannelsElement = document.getElementById("totalChannels");

const toast = document.getElementById("toast");


/* =========================================
   APPLICATION DATA
========================================= */

let channelData = null;

let categories = [];

let allChannels = [];

let activeCategory = null;

let favorites = [];

let recentlyWatched = [];

let toastTimeout;


/* =========================================
   STORAGE KEYS
========================================= */

const FAVORITES_KEY = "channelLauncherFavorites";

const RECENT_KEY = "channelLauncherRecent";


/* =========================================
   CATEGORY ICONS
========================================= */

const categoryIcons = {

    "entertainment": "🎬",
    "infotainment": "🌍",
    "news": "📰",
    "sports": "🏏",
    "movies": "🍿",
    "music": "🎵",
    "kids": "🧸",
    "devotional": "🙏",
    "lifestyle": "✨",
    "business": "📈",
    "education": "📚",
    "regional": "🌏"

};


/* =========================================
   LOAD LOCAL STORAGE
========================================= */

function loadStorage() {

    try {

        favorites = JSON.parse(
            localStorage.getItem(FAVORITES_KEY) || "[]"
        );

        recentlyWatched = JSON.parse(
            localStorage.getItem(RECENT_KEY) || "[]"
        );

        if (!Array.isArray(favorites)) {
            favorites = [];
        }

        if (!Array.isArray(recentlyWatched)) {
            recentlyWatched = [];
        }

    } catch (error) {

        console.error("Unable to read local storage:", error);

        favorites = [];
        recentlyWatched = [];

    }

}


/* =========================================
   SAVE LOCAL STORAGE
========================================= */

function saveFavorites() {

    try {

        localStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favorites)
        );

    } catch (error) {

        console.error("Unable to save favourites:", error);

        showToast("Unable to save favourites.");

    }

}


function saveRecent() {

    try {

        localStorage.setItem(
            RECENT_KEY,
            JSON.stringify(recentlyWatched)
        );

    } catch (error) {

        console.error("Unable to save history:", error);

    }

}


/* =========================================
   LOAD DATA FROM JSON
========================================= */

async function loadData() {

    try {

        const response = await fetch("data.json");

        if (!response.ok) {

            throw new Error("Unable to load data.json");

        }

        channelData = await response.json();

        if (
            !channelData ||
            typeof channelData.base_url !== "string"
        ) {

            throw new Error("Invalid channel data format.");

        }

        loadStorage();

        categories = Object.keys(channelData).filter(
            key => key !== "base_url" &&
            Array.isArray(channelData[key])
        );

        allChannels = getAllChannels();

        const validIDs = new Set(
            allChannels.map(channel => channel.id)
        );

        favorites = favorites.filter(
            id => validIDs.has(id)
        );

        recentlyWatched = recentlyWatched.filter(
            item =>
                item &&
                validIDs.has(String(item.id)) &&
                typeof item.name === "string"
        );

        saveFavorites();
        saveRecent();

        renderCategories();

        renderRecent();

        renderFavorites();

        updateTotalChannels();

        createCategoryTabs();

    } catch (error) {

        console.error("Error loading channel data:", error);

        totalChannelsElement.textContent = "Unable to load channels";

        showToast(
            "Unable to load data.json. Check your local server."
        );

    }

}


/* =========================================
   GET ALL UNIQUE CHANNELS
========================================= */

function getAllChannels() {

    const channels = new Map();

    categories.forEach(category => {

        channelData[category].forEach(channel => {

            if (
                !channel ||
                channel.id === undefined ||
                channel.id === null ||
                !Array.isArray(channel.c)
            ) {
                return;
            }

            channel.c.forEach(name => {

                if (!name) {
                    return;
                }

                const id = String(channel.id);

                const key = id + "|" + name;

                if (!channels.has(key)) {

                    channels.set(key, {

                        id: id,

                        name: String(name),

                        category: category

                    });

                }

            });

        });

    });

    return getSortedChannels(
        Array.from(channels.values())
    );

}


/* =========================================
   SORT CHANNELS
========================================= */

function getSortedChannels(channels) {

    return [...channels].sort((a, b) => {

        return a.name.localeCompare(
            b.name,
            undefined,
            {
                sensitivity: "base"
            }
        );

    });

}


/* =========================================
   GET CATEGORY ICON
========================================= */

function getCategoryIcon(category) {

    const key = category.toLowerCase();

    return categoryIcons[key] || "📺";

}


/* =========================================
   UPDATE TOTAL CHANNEL COUNT
========================================= */

function updateTotalChannels() {

    totalChannelsElement.textContent =
        allChannels.length.toLocaleString() +
        " unique channel entries";

}


/* =========================================
   CREATE ELEMENT
========================================= */

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;

}

/* =========================================
   RENDER CATEGORY CARDS
========================================= */

function renderCategories() {

    categoryGrid.innerHTML = "";

    const fragment = document.createDocumentFragment();

    categories.forEach(category => {

        const channels = channelData[category];

        const categoryCard = createElement(
            "button",
            "category-card"
        );

        categoryCard.type = "button";

        const icon = createElement(
            "div",
            "category-icon",
            getCategoryIcon(category)
        );

        const info = createElement(
            "div",
            "category-info"
        );

        const name = createElement(
            "div",
            "category-name",
            category
        );

        const count = createElement(
            "div",
            "category-count",
            channels.length + " channels"
        );

        info.append(name, count);

        categoryCard.append(icon, info);

        categoryCard.addEventListener("click", () => {

            selectCategory(category);

        });

        fragment.appendChild(categoryCard);

    });

    categoryGrid.appendChild(fragment);

}


/* =========================================
   CREATE CATEGORY TABS
========================================= */

function createCategoryTabs() {

    categoryTabs.innerHTML = "";

    const allTab = createElement(
        "button",
        "category-tab",
        "All Channels"
    );

    allTab.type = "button";

    allTab.addEventListener("click", () => {

        selectCategory(null);

    });

    categoryTabs.appendChild(allTab);

    categories.forEach(category => {

        const tab = createElement(
            "button",
            "category-tab",
            category
        );

        tab.type = "button";

        tab.addEventListener("click", () => {

            selectCategory(category);

        });

        categoryTabs.appendChild(tab);

    });

}


/* =========================================
   SELECT CATEGORY
========================================= */

function selectCategory(category) {

    activeCategory = category;

    closeSearch();

    channelsSection.hidden = false;

    channelHeading.textContent =
        category || "All Channels";

    channelDescription.textContent = category
        ? "Explore channels in " + category + "."
        : "Explore every available channel.";

    const channels = category
        ? getChannelsByCategory(category)
        : allChannels;

    renderChannels(channels);

    updateActiveTab();

    channelsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* =========================================
   GET CHANNELS BY CATEGORY
========================================= */

function getChannelsByCategory(category) {

    const channels = [];

    if (!channelData[category]) {
        return channels;
    }

    channelData[category].forEach(channel => {

        if (
            !channel ||
            channel.id === undefined ||
            channel.id === null ||
            !Array.isArray(channel.c)
        ) {
            return;
        }

        channel.c.forEach(name => {

            if (!name) {
                return;
            }

            channels.push({

                id: String(channel.id),

                name: String(name),

                category: category

            });

        });

    });

    return getSortedChannels(channels);

}


/* =========================================
   UPDATE ACTIVE CATEGORY TAB
========================================= */

function updateActiveTab() {

    const tabs = categoryTabs.querySelectorAll(
        ".category-tab"
    );

    tabs.forEach((tab, index) => {

        const selected = index === 0
            ? activeCategory === null
            : categories[index - 1] === activeCategory;

        tab.classList.toggle("active", selected);

        tab.setAttribute(
            "aria-pressed",
            String(selected)
        );

    });

}


/* =========================================
   RENDER CHANNELS
========================================= */

function renderChannels(channels) {

    channelGrid.innerHTML = "";

    const fragment = document.createDocumentFragment();

    channels.forEach(channel => {

        fragment.appendChild(
            createChannelCard(channel)
        );

    });

    channelGrid.appendChild(fragment);

    channelCount.textContent =
        channels.length.toLocaleString() + " channels";

    emptyChannels.hidden = channels.length !== 0;

    channelGrid.hidden = channels.length === 0;

}


/* =========================================
   CREATE CHANNEL CARD
========================================= */

function createChannelCard(channel) {

    const card = createElement(
        "div",
        "channel-card"
    );

    // Store channel ID directly on the card.
    card.dataset.channelId = channel.id;

    card.setAttribute("role", "button");

    card.setAttribute("tabindex", "0");

    card.setAttribute(
        "aria-label",
        "Open " + channel.name
    );

    const name = createElement(
        "div",
        "channel-name",
        channel.name
    );

    const favoriteButton = createElement(
        "button",
        "favorite-toggle"
    );

    favoriteButton.type = "button";

    updateFavoriteButton(
        favoriteButton,
        channel.id
    );

    favoriteButton.title = "Toggle favourite";

    favoriteButton.setAttribute(
        "aria-label",
        "Toggle favourite for " + channel.name
    );

    favoriteButton.addEventListener("click", event => {

        event.stopPropagation();

        toggleFavorite(channel.id);

    });

    card.append(name, favoriteButton);

    card.addEventListener("click", () => {

        openChannel(channel);

    });

    card.addEventListener("keydown", event => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();

            openChannel(channel);

        }

    });

    return card;

}

/* =========================================
   UPDATE FAVORITE BUTTON
========================================= */

function updateFavoriteButton(button, id) {

    const isFavorite = favorites.includes(id);

    button.textContent = isFavorite ? "★" : "☆";

    button.classList.toggle(
        "active",
        isFavorite
    );

    button.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );

}


/* =========================================
   TOGGLE FAVORITE
========================================= */

function toggleFavorite(id) {

    if (favorites.includes(id)) {

        favorites = favorites.filter(
            favoriteID => favoriteID !== id
        );

        showToast("Removed from favourites.");

    } else {

        favorites.push(id);

        showToast("Added to favourites.");

    }

    saveFavorites();

    renderFavorites();

    // Update every visible favourite star using channel ID.
    document.querySelectorAll(".channel-card").forEach(card => {

        const button = card.querySelector(".favorite-toggle");

        if (button) {

            updateFavoriteButton(
                button,
                card.dataset.channelId
            );

        }

    });

}


/* =========================================
   RENDER FAVORITES
========================================= */

function renderFavorites() {

    favoriteGrid.innerHTML = "";

    const favoriteChannels = allChannels.filter(
        channel => favorites.includes(channel.id)
    );

    favoriteSection.hidden =
        favoriteChannels.length === 0;

    const fragment = document.createDocumentFragment();

    favoriteChannels.forEach(channel => {

        fragment.appendChild(
            createChannelCard(channel)
        );

    });

    favoriteGrid.appendChild(fragment);

}


/* =========================================
   RENDER RECENTLY WATCHED
========================================= */

function renderRecent() {

    recentGrid.innerHTML = "";

    recentSection.hidden =
        recentlyWatched.length === 0;

    const fragment = document.createDocumentFragment();

    recentlyWatched.forEach(item => {

        const channel = allChannels.find(
            ch =>
                ch.id === String(item.id) &&
                ch.name === item.name
        );

        if (!channel) {
            return;
        }

        fragment.appendChild(
            createChannelCard(channel)
        );

    });

    recentGrid.appendChild(fragment);

}


/* =========================================
   RECORD RECENTLY WATCHED
========================================= */

function addToRecent(channel) {

    recentlyWatched = recentlyWatched.filter(
        item => !(
            item.id === channel.id &&
            item.name === channel.name
        )
    );

    recentlyWatched.unshift({

        id: channel.id,

        name: channel.name,

        category: channel.category

    });

    // Keep the latest 10 entries.
    recentlyWatched = recentlyWatched.slice(0, 10);

    saveRecent();

    renderRecent();

}

/* =========================================
   GENERATE CHANNEL URL
========================================= */

function getChannelURL(channelID) {

    return channelData.base_url +
        encodeURIComponent(channelID) +
        "&autoplay=1";

}


/* =========================================
   OPEN CHANNEL DIRECTLY
========================================= */

function openChannel(channel) {

    if (!channel || !channel.id) {
        return;
    }

    addToRecent(channel);

    const url = getChannelURL(channel.id);

    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );

}


/* =========================================
   OPEN RANDOM CHANNEL
========================================= */

function openRandomChannel() {

    const channels = activeCategory
        ? getChannelsByCategory(activeCategory)
        : allChannels;

    if (!channels.length) {

        showToast("No channels available.");

        return;

    }

    const randomIndex = Math.floor(
        Math.random() * channels.length
    );

    const channel = channels[randomIndex];

    openChannel(channel);

}


/* =========================================
   SEARCH CHANNELS
========================================= */

function searchChannels() {

    const searchValue = channelSearch.value
        .trim()
        .toLowerCase();

    clearSearch.hidden = !searchValue;

    if (!searchValue) {

        closeSearch();

        return;

    }

    const matches = allChannels.filter(channel => {

        return (
            channel.name.toLowerCase().includes(searchValue) ||
            channel.category.toLowerCase().includes(searchValue)
        );

    });

    renderSearchResults(matches);

}


/* =========================================
   RENDER SEARCH RESULTS
========================================= */

function renderSearchResults(matches) {

    searchResults.innerHTML = "";

    searchResults.classList.add("active");

    if (!matches.length) {

        searchResults.appendChild(
            createElement(
                "div",
                "search-empty",
                "No matching channels found."
            )
        );

        return;

    }

    const fragment = document.createDocumentFragment();

    // Display up to 30 matching results.
    matches.slice(0, 30).forEach(channel => {

        const result = createElement(
            "button",
            "search-result"
        );

        result.type = "button";

        const info = createElement(
            "div"
        );

        const name = createElement(
            "div",
            "search-result-name",
            channel.name
        );

        const category = createElement(
            "div",
            "search-result-category",
            channel.category
        );

        info.append(name, category);

        const arrow = createElement(
            "span",
            "search-result-arrow",
            "↗"
        );

        result.append(info, arrow);

        result.addEventListener("click", () => {

            openChannel(channel);

            channelSearch.value = "";

            clearSearch.hidden = true;

            closeSearch();

        });

        fragment.appendChild(result);

    });

    searchResults.appendChild(fragment);

    if (matches.length > 30) {

        searchResults.appendChild(
            createElement(
                "div",
                "search-empty",
                "Showing first 30 of " +
                matches.length +
                " results. Refine your search."
            )
        );

    }

}


/* =========================================
   CLOSE SEARCH
========================================= */

function closeSearch() {

    searchResults.classList.remove("active");

    searchResults.innerHTML = "";

}


/* =========================================
   CLEAR SEARCH
========================================= */

function clearSearchInput() {

    channelSearch.value = "";

    clearSearch.hidden = true;

    closeSearch();

    channelSearch.focus();

}


/* =========================================
   CLEAR RECENT HISTORY
========================================= */

function clearRecentHistory() {

    recentlyWatched = [];

    saveRecent();

    renderRecent();

    showToast("Watch history cleared.");

}

/* =========================================
   SHOW TOAST
========================================= */

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 2200);

}


/* =========================================
   KEYBOARD SHORTCUTS
========================================= */

document.addEventListener("keydown", event => {

    const typing =

        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.isContentEditable;

    // Escape closes search suggestions.
    if (event.key === "Escape") {

        closeSearch();

        if (channelSearch.value) {

            channelSearch.value = "";

            clearSearch.hidden = true;

        }

        return;

    }

    // Do not activate shortcuts while typing.
    if (
        typing ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
    ) {
        return;
    }

    // "/" focuses search.
    if (event.key === "/") {

        event.preventDefault();

        channelSearch.focus();

        return;

    }

    // R opens a random channel.
    if (event.key.toLowerCase() === "r") {

        openRandomChannel();

        return;

    }

    // F scrolls to favourites.
    if (event.key.toLowerCase() === "f") {

        if (!favoriteSection.hidden) {

            favoriteSection.scrollIntoView({
                behavior: "smooth"
            });

        } else {

            showToast(
                "You haven't added any favourites yet."
            );

        }

        return;

    }

    // Number keys 1-9 select categories.
    const number = Number(event.key);

    if (
        Number.isInteger(number) &&
        number >= 1 &&
        number <= 9 &&
        categories[number - 1]
    ) {

        selectCategory(categories[number - 1]);

    }

});


/* =========================================
   SEARCH EVENT LISTENERS
========================================= */

channelSearch.addEventListener(
    "input",
    searchChannels
);

channelSearch.addEventListener(
    "focus",
    searchChannels
);

clearSearch.addEventListener(
    "click",
    clearSearchInput
);


/* =========================================
   RANDOM BUTTONS
========================================= */

randomButton.addEventListener(
    "click",
    openRandomChannel
);

channelRandomButton.addEventListener(
    "click",
    openRandomChannel
);


/* =========================================
   CLEAR HISTORY BUTTON
========================================= */

clearRecentButton.addEventListener(
    "click",
    clearRecentHistory
);


/* =========================================
   CLOSE SEARCH WHEN CLICKING OUTSIDE
========================================= */

document.addEventListener("click", event => {

    if (!event.target.closest(".search-wrapper")) {

        closeSearch();

    }

});


/* =========================================
   INITIALIZE APPLICATION
========================================= */

loadData();
