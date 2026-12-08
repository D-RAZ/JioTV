
/* =================================
   CHANNEL LAUNCHER
   Main JavaScript
================================= */


/* =================================
   GET HTML ELEMENTS
================================= */

const categorySearch = document.getElementById("categorySearch");
const channelSearch = document.getElementById("channelSearch");

const categoryDropdown = document.getElementById("categoryDropdown");
const channelDropdown = document.getElementById("channelDropdown");

const randomButton = document.getElementById("randomButton");
const selectedButton = document.getElementById("selectedButton");


/* =================================
   STORE CHANNEL DATA
================================= */

let channelData = null;

let selectedCategory = "";
let selectedChannelID = "";

let allChannels = [];


/* =================================
   LOAD DATA FROM JSON
================================= */

async function loadData() {

    try {

        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Unable to load data.json");
        }

        channelData = await response.json();

        allChannels = getAllChannels();

        populateCategories();

        populateChannels();

    } catch (error) {

        console.error("Error loading channel data:", error);

        alert(
            "Unable to load data.json.\n\n" +
            "Please make sure the webpage is running through a local web server " +
            "and data.json is in the correct folder."
        );

    }

}


/* =================================
   GET ALL UNIQUE CHANNELS
================================= */

function getAllChannels() {

    const channels = new Map();

    Object.keys(channelData).forEach(category => {

        if (category === "base_url") {
            return;
        }

        channelData[category].forEach(channel => {

            channels.set(channel.id, channel);

        });

    });

    return Array.from(channels.values());

}


/* =================================
   GET SORTED CHANNELS
================================= */

function getSortedChannels(channels) {

    return [...channels].sort((a, b) => {

        return a.c[0].localeCompare(
            b.c[0],
            undefined,
            { sensitivity: "base" }
        );

    });

}


/* =================================
   POPULATE CATEGORY DROPDOWN
================================= */

function populateCategories() {

    const categories = Object.keys(channelData).filter(
        key => key !== "base_url"
    );

    categoryDropdown.innerHTML = "";

    categories.forEach(category => {

        const option = document.createElement("div");

        option.className = "dropdown-option";
        option.textContent = category;

        option.addEventListener("click", () => {

            selectCategory(category);

        });

        categoryDropdown.appendChild(option);

    });

}


/* =================================
   SEARCH CATEGORY
================================= */

function searchCategories() {

    const searchValue = categorySearch.value
        .trim()
        .toLowerCase();

    const options = categoryDropdown.querySelectorAll(
        ".dropdown-option"
    );

    let matchCount = 0;

    options.forEach(option => {

        const categoryName = option.textContent.toLowerCase();

        const matches = categoryName.includes(searchValue);

        option.style.display = matches ? "block" : "none";

        option.classList.toggle(
            "selected",
            option.textContent === selectedCategory
        );

        if (matches) {
            matchCount++;
        }

    });

    showNoResults(categoryDropdown, matchCount);

    categoryDropdown.classList.add("active");

}


/* =================================
   SELECT CATEGORY
================================= */

function selectCategory(category) {

    selectedCategory = category;

    categorySearch.value = category || "";

    categoryDropdown.classList.remove("active");

    populateChannels();

}


/* =================================
   POPULATE CHANNEL DROPDOWN
================================= */

function populateChannels() {

    // Reset channel selection
    selectedChannelID = "";

    channelSearch.value = "";

    selectedButton.disabled = true;

    channelDropdown.innerHTML = "";

    let channels;

    if (selectedCategory) {

        // Show channels belonging to selected category
        channels = channelData[selectedCategory];

    } else {

        // Show all unique channels
        channels = allChannels;

    }

    // Sort channels alphabetically
    const sortedChannels = getSortedChannels(channels);

    // Populate channel dropdown
    sortedChannels.forEach(channel => {

        channel.c.forEach(channelName => {

            const option = document.createElement("div");

            option.className = "dropdown-option";

            option.textContent = channelName;

            option.dataset.channelId = channel.id;

            option.addEventListener("click", () => {

                selectChannel(channel.id, channelName);

            });

            channelDropdown.appendChild(option);

        });

    });

    // Enable channel search
    channelSearch.disabled = false;

    // Enable random button only if channels exist
    randomButton.disabled = channels.length === 0;

}


/* =================================
   SEARCH CHANNELS
================================= */

function searchChannels() {

    const searchValue = channelSearch.value
        .trim()
        .toLowerCase();

    const options = channelDropdown.querySelectorAll(
        ".dropdown-option"
    );

    let matchCount = 0;

    options.forEach(option => {

        const channelName = option.textContent.toLowerCase();

        const matches = channelName.includes(searchValue);

        option.style.display = matches ? "block" : "none";

        option.classList.toggle(
            "selected",
            option.dataset.channelId === selectedChannelID
        );

        if (matches) {
            matchCount++;
        }

    });

    showNoResults(channelDropdown, matchCount);

    channelDropdown.classList.add("active");

}


/* =================================
   SELECT CHANNEL
================================= */

function selectChannel(channelID, channelName) {

    selectedChannelID = channelID;

    channelSearch.value = channelName;

    channelDropdown.classList.remove("active");

    selectedButton.disabled = false;

}


/* =================================
   SHOW NO RESULTS MESSAGE
================================= */

function showNoResults(dropdown, matchCount) {

    const existingMessage = dropdown.querySelector(".no-results");

    if (existingMessage) {
        existingMessage.remove();
    }

    if (matchCount === 0) {

        const message = document.createElement("div");

        message.className = "no-results";

        message.textContent = "No matching results found";

        dropdown.appendChild(message);

    }

}


/* =================================
   GENERATE CHANNEL URL
================================= */

function getChannelURL(channelID) {

    return channelData.base_url + channelID + "&autoplay=1";

}


/* =================================
   OPEN RANDOM CHANNEL
================================= */

function openRandomChannel() {

    const channels = selectedCategory
        ? channelData[selectedCategory]
        : allChannels;

    if (!channels || channels.length === 0) {
        return;
    }

    const randomIndex = Math.floor(
        Math.random() * channels.length
    );

    const randomChannel = channels[randomIndex];

    const url = getChannelURL(randomChannel.id);

    window.open(url, "_blank", "noopener,noreferrer");

}


/* =================================
   OPEN SELECTED CHANNEL
================================= */

function openSelectedChannel() {

    if (!selectedChannelID) {
        return;
    }

    const url = getChannelURL(selectedChannelID);

    window.open(url, "_blank", "noopener,noreferrer");

}


/* =================================
   EVENT LISTENERS
================================= */

// Category search
categorySearch.addEventListener("input", searchCategories);


// Open category dropdown on focus
categorySearch.addEventListener("focus", searchCategories);


// Channel search
channelSearch.addEventListener("input", searchChannels);


// Open channel dropdown on focus
channelSearch.addEventListener("focus", searchChannels);


// Random channel button
randomButton.addEventListener("click", openRandomChannel);


// Selected channel button
selectedButton.addEventListener("click", openSelectedChannel);


// Close dropdowns when clicking outside
document.addEventListener("click", function (event) {

    if (!event.target.closest(".dropdown-container")) {

        categoryDropdown.classList.remove("active");

        channelDropdown.classList.remove("active");

    }

});


/* =================================
   KEYBOARD NAVIGATION
================================= */

// Close dropdowns using Escape
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        categoryDropdown.classList.remove("active");

        channelDropdown.classList.remove("active");

    }

});


/* =================================
   INITIALIZE APPLICATION
================================= */

loadData();
