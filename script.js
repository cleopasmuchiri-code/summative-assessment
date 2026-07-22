// public dictionary url

const url = "https://api.dictionaryapi.dev/api/v2/entries/en/";

// import html tags

const form = document.getElementById("word-search");
const display = document.getElementById("display");
const nameDisplay = document.getElementById("searched-name");
const audioDisplay = document.getElementById("word-audio");
const phoneticsDisplay = document.getElementById("phonetic");
const meaningsDisplay = document.getElementById("meanings");
const playButton = document.getElementById("audio-button");
const searchButtonText = document.getElementById("search-button-text");
const favoriteButton = document.getElementById("favorite-button");
const favoritesList = document.getElementById("favorites-list");
const favoritesEmpty = document.getElementById("favorites-empty");

// add event listener to the form

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const wordInput = document.getElementById("word-search-input");
  const word = wordInput.value.trim();

  if (!word) {
    wordInput.focus();
    return;
  }

  fetchWordMeaning(word);
  wordInput.value = "";
});

// fetch function

async function fetchWordMeaning(word) {
  setLoadingState(word);

  try {
    const response = await fetch(`${url}${word}`);
    const data = await response.json();

    if (!response.ok) {
      displayErrors(data);
      return;
    }

    meaningsDisplay.innerHTML = "";
    playButton.classList.remove("is-audio");
    playButton.disabled = true;
    searchButtonText.textContent = "Search Word";

    displayMeaning(data);
  } catch (error) {
    console.log("Error is:", error.message);
  }
}

// display the errors
function displayErrors(data) {
  meaningsDisplay.innerHTML = "";
  nameDisplay.innerHTML = "";
  phoneticsDisplay.innerHTML = "";
  searchButtonText.textContent = "Search Word";
  audioDisplay.src = "";
  playButton.classList.remove("is-audio");
  playButton.classList.remove("is-playing");
  playButton.disabled = true;

  favoriteButton.disabled = true;
  favoriteButton.classList.remove("is-faved");

  const errorMessageTitle = document.createElement("h2");
  errorMessageTitle.textContent = data.title;
  errorMessageTitle.classList.add("error-title");

  const errorMessage = document.createElement("p");
  errorMessage.textContent = data.message;
  errorMessage.classList.add("error-message");

  const errorMessageResolution = document.createElement("p");
  errorMessageResolution.textContent = data.resolution;
  errorMessageResolution.classList.add("error-resolution");

  meaningsDisplay.appendChild(errorMessageTitle);
  meaningsDisplay.appendChild(errorMessage);
  meaningsDisplay.appendChild(errorMessageResolution);
}

// display the meanings
function displayMeaning(data) {
  const firstData = data[0];

  const name = firstData.word;
  nameDisplay.textContent = name;

  const phonetics = firstData.phonetics[0];

  const phonetic = phonetics?.text ?? "";
  phoneticsDisplay.textContent = phonetic;

  const phoneticWithAudio = firstData.phonetics.find((p) => p.audio);
  const audioUrl = phoneticWithAudio ? phoneticWithAudio.audio : null;
  audioDisplay.src = audioUrl;

  playButton.classList.add("is-audio");
  playButton.disabled = false;
  playButton.classList.remove("is-playing");

  favoriteButton.disabled = false;
  if (isFavorited(name)) {
    favoriteButton.classList.add("is-faved");
  } else {
    favoriteButton.classList.remove("is-faved");
  }

  data.forEach((entry) => {
    entry.meanings.forEach((meaning) => {
      const meaningBlock = document.createElement("div");
      meaningBlock.classList.add("meaning-block");

      const partsOfSpeechDisplay = document.createElement("i");
      partsOfSpeechDisplay.textContent = meaning.partOfSpeech;
      partsOfSpeechDisplay.classList.add("partsOfSpeech");
      meaningBlock.appendChild(partsOfSpeechDisplay);

      meaning.definitions.forEach((def, index) => {
        const definitionBlock = document.createElement("div");
        definitionBlock.classList.add("definition-block");

        const definitionDisplay = document.createElement("p");
        definitionDisplay.textContent = `${index + 1}. ${def.definition}`;
        definitionBlock.appendChild(definitionDisplay);

        renderTermList(definitionBlock, def.synonyms, "synonym-list");
        renderTermList(definitionBlock, def.antonyms, "antonym-list");

        meaningBlock.appendChild(definitionBlock);
      });

      renderTermList(meaningBlock, meaning?.synonyms, "synonym-list");
      renderTermList(meaningBlock, meaning?.antonyms, "antonym-list");

      meaningsDisplay.appendChild(meaningBlock);
    });
  });
}

// play audio
playButton.addEventListener("click", () => {
  if (!audioDisplay.src) return;

  if (audioDisplay.paused) {
    audioDisplay.play();
  } else {
    audioDisplay.pause();
  }
});

// favourites button
favoriteButton.addEventListener("click", () => {
  const word = nameDisplay.textContent;

  if (isFavorited(word)) {
    removeFavorite(word);
    favoriteButton.classList.remove("is-faved");
  } else {
    addFavourite(word);
    favoriteButton.classList.add("is-faved");
  }

  renderFavorites();
});

audioDisplay.addEventListener("play", () => {
  playButton.classList.add("is-playing");
});

audioDisplay.addEventListener("pause", () => {
  playButton.classList.remove("is-playing");
});

audioDisplay.addEventListener("ended", () => {
  playButton.classList.remove("is-playing");
});

// help populate the lists with synonyms and antonyms
function renderTermList(container, terms, className) {
  if (!terms || terms.length === 0) return;
  const list = document.createElement("ul");
  list.classList.add(className);
  terms.forEach((term) => {
    const item = document.createElement("li");
    item.textContent = term;
    list.appendChild(item);
  });
  container.appendChild(list);
}

// function for loading state
function setLoadingState(word) {
  nameDisplay.textContent = word;
  phoneticsDisplay.textContent = "";
  meaningsDisplay.innerHTML = `<p class="loading-text">Looking up "${word}"…</p>`;
  searchButtonText.textContent = "Searching...";
}

// functions for favourites

// get favourites
function getFavorites() {
  const stored = localStorage.getItem("favourites");
  return stored ? JSON.parse(stored) : [];
}

// add to favourites
function addFavourite(word) {
  const favourites = getFavorites();

  if (favourites.includes(word)) return;

  const updated = [...favourites, word];
  localStorage.setItem("favourites", JSON.stringify(updated));
}

// remove from favourites
function removeFavorite(word) {
  const favorites = getFavorites();
  const updated = favorites.filter((fav) => fav !== word);
  localStorage.setItem("favourites", JSON.stringify(updated));
}

// check if its favourite
function isFavorited(word) {
  return getFavorites().includes(word);
}

// render favourites
function renderFavorites() {
  const favorites = getFavorites();
  favoritesList.innerHTML = "";

  if (favorites.length === 0) {
    favoritesEmpty.classList.remove("hidden");
    return;
  }
  favoritesEmpty.classList.add("hidden");

  favorites.forEach((word) => {
    const chip = document.createElement("button");
    chip.classList.add("favorite-chip");
    chip.type = "button";

    const label = document.createElement("span");
    label.textContent = word;
    chip.appendChild(label);

    const removeBtn = document.createElement("span");
    removeBtn.classList.add("remove-chip");
    removeBtn.innerHTML = `<i class="fa-solid fa-xmark"></i>`;
    chip.appendChild(removeBtn);

    chip.addEventListener("click", () => {
      fetchWordMeaning(word);
    });

    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeFavorite(word);
      renderFavorites();
      if (nameDisplay.textContent === word) {
        favoriteButton.classList.remove("is-faved");
      }
    });

    favoritesList.appendChild(chip);
  });
}

renderFavorites();
