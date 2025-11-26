document.addEventListener('DOMContentLoaded', () => {

    /* ===== MAPA DE CORES POR TIPO ===== */
    const pokemonTypes = {
        fire: "type-fire",
        water: "type-water",
        grass: "type-grass",
        electric: "type-electric",
        ice: "type-ice",
        fighting: "type-fighting",
        poison: "type-poison",
        ground: "type-ground",
        flying: "type-flying",
        psychic: "type-psychic",
        bug: "type-bug",
        rock: "type-rock",
        ghost: "type-ghost",
        dark: "type-dark",
        dragon: "type-dragon",
        steel: "type-steel",
        fairy: "type-fairy",
        normal: "type-normal"
    };


    const searchHistory = [];
    const historyList = document.getElementById('history-list');
    const searchButton = document.getElementById('search-button');
    const pokemonInput = document.getElementById('pokemon-input');
    const pokemonListDiv = document.getElementById('pokemon-list');
    const loadMoreButton = document.getElementById('load-more-button');
    const pokemonInfoDiv = document.getElementById('pokemon-info');

    let offset = 0;
    let activeDetailCard = null;


    /* ===== BOTÃO DE BUSCA ===== */
    searchButton.addEventListener('click', () => {
        const value = pokemonInput.value.toLowerCase().trim();
        if (value) {
            fetchAndDisplayDetails(value, pokemonInfoDiv, true);
        } else {
            pokemonInfoDiv.innerHTML =
                '<p style="color:red;">Digite o nome ou ID do Pokémon.</p>';
        }
    });


    /* ===== RESETA O CARD ATIVO ===== */
    function resetActiveCard() {
        if (activeDetailCard && activeDetailCard.pokemonData) {

            // Remove classes de tipo
            activeDetailCard.className = "pokemon-card list-item";

            const data = activeDetailCard.pokemonData;
            const pokeId = data.id;

            activeDetailCard.innerHTML = `
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokeId}.png">
                <h3>${data.name}</h3>
            `;

            addCardClickListener(activeDetailCard, data.name, pokeId);
            activeDetailCard = null;

        } else if (pokemonInfoDiv.classList.contains('active-details')) {
            pokemonInfoDiv.className = "pokemon-card details-card";
            pokemonInfoDiv.innerHTML = "";
        }
    }


    /* ===== BUSCA DETALHES ===== */
    async function fetchAndDisplayDetails(query, target, isManual = false) {

        if (!isManual) resetActiveCard();

        target.innerHTML = "<p>Carregando...</p>";

        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
            if (!response.ok) {
                target.innerHTML = `<p style="color:red;">Pokémon não encontrado!</p>`;
                return;
            }

            const data = await response.json();
            addToHistory(data.name);
            displayPokemonDetails(data, target, isManual);

        } catch (e) {
            target.innerHTML = `<p style="color:red;">Erro ao buscar dados.</p>`;
        }
    }


    /* ===== EXIBIR DETALHES ===== */
    function displayPokemonDetails(pokemon, card, isManual) {

        if (!isManual) {
            activeDetailCard = card;
            card.pokemonData = pokemon;
        }

        // remove todas classes antigas
        card.className = "pokemon-card details-card active-details";

        // PEGA O TIPO PRINCIPAL
        const mainType = pokemon.types[0].type.name;

        // APPLY CLASS DE COR
        const typeClass = pokemonTypes[mainType];
        if (typeClass) {
            card.classList.add(typeClass);
        }

        const types = pokemon.types.map(t => t.type.name).join(", ");
        const img = pokemon.sprites.other['official-artwork'].front_default;

        card.innerHTML = `
            <h2>${pokemon.name} (#${pokemon.id})</h2>
            <img class="detail-img" src="${img}">
            <p><strong>Tipo:</strong> ${types}</p>
            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
        `;

        if (isManual) {
            const close = document.createElement("button");
            close.textContent = "Limpar Card";
            close.classList.add("close-details-button");
            close.onclick = resetActiveCard;
            card.appendChild(close);
        }
    }


    /* ===== HISTÓRICO ===== */
    function addToHistory(name) {
        if (!searchHistory.includes(name)) searchHistory.push(name);
        displayHistory();
    }

    function displayHistory() {
        historyList.innerHTML = "";
        searchHistory.forEach(name => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = "#";
            a.textContent = name;
            a.onclick = () => fetchAndDisplayDetails(name, pokemonInfoDiv, true);
            li.appendChild(a);
            historyList.appendChild(li);
        });
    }


    /* ===== CLICK EM CARDS DA LISTA ===== */
    function addCardClickListener(card, name) {
        card.addEventListener('click', () => {
            fetchAndDisplayDetails(name, card, false);
        }, { once: true });
    }


    /* ===== LISTA INICIAL ===== */
    function displayPokemonList(list) {
        list.forEach(p => {
            const card = document.createElement("div");
            card.classList.add("pokemon-card", "list-item");

            const id = p.url.split("/").filter(Boolean).pop();

            card.innerHTML = `
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png">
                <h3>${p.name}</h3>
            `;

            addCardClickListener(card, p.name);
            pokemonListDiv.appendChild(card);
        });
    }

    async function fetchPokemonList(offset = 0) {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=150&offset=${offset}`);
        const data = await res.json();
        displayPokemonList(data.results);
    }

    loadMoreButton.addEventListener('click', () => {
        offset += 150;
        fetchPokemonList(offset);
    });

    fetchPokemonList(offset);


});


function displayPokemonDetails(pokemon, card, isManual) {
    if (!isManual) {
        activeDetailCard = card;
        card.pokemonData = pokemon;
    }

    // Remove todas as classes antigas
    card.className = "pokemon-card details-card active-details";

    // PEGA O TIPO PRINCIPAL
    const mainType = pokemon.types[0].type.name;

    // Apply class de cor para o tipo do Pokémon no card
    const typeClass = pokemonTypes[mainType];
    if (typeClass) {
        card.classList.add(typeClass);
    }

    const types = pokemon.types.map(t => t.type.name).join(", ");
    const img = pokemon.sprites.other['official-artwork'].front_default;

    card.innerHTML = `
        <h2>${pokemon.name} (#${pokemon.id})</h2>
        <img class="detail-img" src="${img}">
        <p><strong>Tipo:</strong> ${types}</p>
        <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
        <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
        <button class="${typeClass}">Veja o tipo</button>
    `;

    if (isManual) {
        const close = document.createElement("button");
        close.textContent = "Limpar Card";
        close.classList.add("close-details-button");
        close.onclick = resetActiveCard;
        card.appendChild(close);
    }
}
