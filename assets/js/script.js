const pokemonList = document.getElementById('pokemonList')
const loadMoreButton = document.getElementById('loadMoreButton')

const maxRecords = 151
const limit = 10
let offset = 0;

// Mantém referência aos pokemons exibidos
const renderedPokemons = [];

function convertPokemonToLi(pokemon, index) {
    return `
        <li class="pokemon ${pokemon.type}" data-pokemon-index="${index}">
            <span class="number">#${pokemon.number}</span>
            <span class="name">${pokemon.name}</span>
            <div class="detail">
                <ol class="types">
                    ${pokemon.types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
                </ol>
                <img src="${pokemon.photo}"
                     alt="${pokemon.name}">
            </div>
        </li>
    `
}

function attachPokemonClickEvents() {
    // Seleciona todos os lis de pokemons
    const pokemonLis = pokemonList.querySelectorAll('li.pokemon');
    pokemonLis.forEach((li) => {
        li.addEventListener('click', function () {
            const index = parseInt(this.getAttribute('data-pokemon-index'));
            showPokemonModal(renderedPokemons[index]);
        });
    });
}

function loadPokemonItens(offset, limit) {
    pokeApi.getPokemons(offset, limit).then((pokemons = []) => {
        // Salva objetos renderizados
        renderedPokemons.push(...pokemons);
        const offsetIndex = renderedPokemons.length - pokemons.length;
        const newHtml = pokemons.map((pokemon, i) =>
            convertPokemonToLi(pokemon, offsetIndex + i)
        ).join('')
        pokemonList.innerHTML += newHtml
        attachPokemonClickEvents();
    })
}

function showPokemonModal(pokemon) {
    const modal = document.getElementById('pokemonModal');
    const modalContent = document.getElementById('modalPokemonContent');
    const modalBox = modalContent.parentElement;

    // remove classes de tipos anteriores
    const typeClasses = ['normal','grass','fire','water','electric','ice','ground','flying','poison','fighting','psychic','dark','rock','bug','ghost','steel','dragon','fairy'];
    modalBox.classList.remove(...typeClasses);
    // adiciona classe do tipo principal
    modalBox.classList.add(pokemon.type);

    modalContent.innerHTML = `
        <h2>${pokemon.name} <span class="number">#${pokemon.number}</span></h2>
        <img src="${pokemon.photo}" alt="${pokemon.name}" style="max-width:120px;">
        <p><b>Tipo(s):</b> ${pokemon.types.join(', ')}</p>
        <p><b>Altura:</b> ${pokemon.height / 10} m</p>
        <p><b>Peso:</b> ${pokemon.weight / 10} kg</p>
        <p><b>Habilidades:</b> ${pokemon.abilities.join(', ')}</p>
    `;
    // Animação: remove .hide se havia, adiciona .show
    modal.classList.remove('hide');
    modal.classList.add('show');
    // Impede scroll da página
    document.body.style.overflow = 'hidden';
}

function hidePokemonModal() {
    const modal = document.getElementById('pokemonModal');
    // Remove .show, adiciona .hide pra fading
    modal.classList.remove('show');
    modal.classList.add('hide');
    // Remove overflow hidden do body ao fechar
    document.body.style.overflow = '';
}

document.getElementById('closeModal').onclick = hidePokemonModal;

window.onclick = function(event) {
    const modal = document.getElementById('pokemonModal');
    if (event.target === modal && modal.classList.contains('show')) {
        hidePokemonModal();
    }
}

// Garante que após transição o modal seja invisível, mantendo classes limpas
const modalElem = document.getElementById('pokemonModal');
modalElem.addEventListener('transitionend', function(e) {
    if (modalElem.classList.contains('hide')) {
        // Mantém pronto pro próximo show
        modalElem.classList.remove('hide');
    }
});

loadPokemonItens(offset, limit)

loadMoreButton.addEventListener('click', () => {
    offset += limit
    const qtdRecordsWithNexPage = offset + limit

    if (qtdRecordsWithNexPage >= maxRecords) {
        const newLimit = maxRecords - offset
        loadPokemonItens(offset, newLimit)

        loadMoreButton.parentElement.removeChild(loadMoreButton)
    } else {
        loadPokemonItens(offset, limit)
    }
})