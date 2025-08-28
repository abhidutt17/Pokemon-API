const MAX_STAT = 255;

document.querySelectorAll(".stat").forEach(stat => {
  const value = stat.getAttribute("data-value");
  const percent = (value / MAX_STAT) * 100;
  stat.querySelector(".fill").style.width = percent + "%";
});

// ----------------------
// API Endpoints
// ----------------------
const apiEndPoint = "https://pokeapi.co/api/v2/pokemon";
const speciesAboutEndPoint = "https://pokeapi.co/api/v2/pokemon-species";

// ----------------------
// Type Colors
// ----------------------
const typesColor = {
  water: "#6493EB",
  grass: "#74CB48",
  fire: "#F57D31",
  bug: "#A7B723",
  dark: "#75574C",
  electric: "#F9CF30",
  ghost: "#70559B",
  normal: "#AAA67F",
  poison: "#A43E9E",
  psychic: "#FB5584",
  steel: "#B7B9D0",
  dragon: "#7037FF",
  fairy: "#E69EAC",
  fighting: "#C12239",
  flying: "#A891EC",
  ground: "#DEC16B",
  ice: "#9AD6DF",
  rock: "#B69E31",
};

// ----------------------
// Helpers
// ----------------------
const getRandomPokemonId = () => Math.floor(Math.random() * 898) + 1;

// ----------------------
// Fetch Pokémon Data
// ----------------------
async function fetchPokemonData() {
  const id = getRandomPokemonId();
  const data = { types: [], abilities: [], stats: {} };

  try {
    // Base Pokémon
    const res = await fetch(`${apiEndPoint}/${id}`);
    const pokemon = await res.json();

    data.id = pokemon.id;
    data.name = pokemon.name;
    data.avatar = pokemon.sprites.other["official-artwork"].front_default;
    data.weight = (pokemon.weight / 10) + " kg";
    data.height = (pokemon.height / 10) + " m";
    data.types = pokemon.types.map((t) => t.type.name);
    data.abilities = pokemon.abilities.map((a) => a.ability.name);

    data.stats = {
      hp: pokemon.stats.find((s) => s.stat.name === "hp").base_stat,
      atk: pokemon.stats.find((s) => s.stat.name === "attack").base_stat,
      def: pokemon.stats.find((s) => s.stat.name === "defense").base_stat,
      spd: pokemon.stats.find((s) => s.stat.name === "speed").base_stat,
    };

    // Species for description
    const speciesRes = await fetch(`${speciesAboutEndPoint}/${id}`);
    const species = await speciesRes.json();
    const englishFlavor = species.flavor_text_entries.find(
      (e) => e.language.name === "en"
    );
    data.about = englishFlavor ? englishFlavor.flavor_text : "";
  } catch (err) {
    console.error("Error fetching Pokémon:", err);
  }

  return data;
}

// ----------------------
// Render to DOM
// ----------------------
function renderPokemon(pokemon) {
  const mainColor = typesColor[pokemon.types[0]] || "#AAA67F";

  const bgcolor = document.getElementById("name-container");
  bgcolor.style.backgroundColor = mainColor;
  const borderColor = document.getElementById("container");
  borderColor.style.borderColor = mainColor;

  // Name + ID
  document.getElementById("pokemonName").textContent =
    pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
  document.getElementById("pokemonNumber").textContent =
    "#" + pokemon.id.toString().padStart(4, "0");

  // Avatar
  document.getElementById("image").src = pokemon.avatar;

  // Types
  const attr1 = document.getElementById("attribute1");
  const attr2 = document.getElementById("attribute2");

  attr1.textContent = pokemon.types[0] || "";
  attr1.style.backgroundColor = typesColor[pokemon.types[0]] || "#AAA67F";

  attr2.textContent = pokemon.types[1] || "";
  attr2.style.backgroundColor =
    typesColor[pokemon.types[1]] || "burlywood";

  // Weight & Height
  document.getElementById("weight").textContent = pokemon.weight;
  document.getElementById("height").textContent = pokemon.height;

  // Abilities
  const movesContainer = document.querySelector("#about-moves");
  movesContainer.innerHTML = ""; // clear old
  pokemon.abilities.forEach((a) => {
    const li = document.createElement("li");
    li.textContent = a;
    movesContainer.appendChild(li);
  });
  const movesHeading = document.createElement("p");
  movesHeading.className = "subheadings";
  movesHeading.textContent = "Moves";
  movesContainer.appendChild(movesHeading);

  // About / Description
  document.getElementById("discription").textContent = pokemon.about;

  // Stats bars
  const statsConfig = [
    { key: "hp", selector: "#base-stats .stat:nth-child(2)" },
    { key: "atk", selector: "#base-stats .stat:nth-child(3)" },
    { key: "def", selector: "#base-stats .stat:nth-child(4)" },
    { key: "spd", selector: "#base-stats .stat:nth-child(5)" },
  ];

  statsConfig.forEach((stat) => {
    const value = pokemon.stats[stat.key];
    const statEl = document.querySelector(stat.selector);
    statEl.querySelector(".number").textContent = value;
    statEl.querySelector(".fill").style.width =
    (value / MAX_STAT * 100) + "%";
    statEl.querySelector(".fill").style.backgroundColor = mainColor;
  });
}


// ----------------------
// Init
// ----------------------
async function fetchAndRenderPokemon() {
  const data = await fetchPokemonData();
  renderPokemon(data);
}

// Button for new random
document.getElementById("randomCard").addEventListener("click", fetchAndRenderPokemon);

// First load
fetchAndRenderPokemon();