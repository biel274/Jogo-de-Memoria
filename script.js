const memoryGame = document.querySelector('.memory-game');

// Modifique disableCards para chamar checkGameEnd
const originalDisableCards = disableCards; // <--- Esta linha é redundante, mas a lógica está abaixo
disableCards = function() { // <--- **PROBLEMA ENCONTRADO AQUI**
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    resetBoard();
    checkGameEnd();
};

// Array de ícones para as cartas (6 pares = 12 cartas)
const cardArray = [
    { name: 'apple', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/360_F_798985391_dLEcdIQl6mieqkXyWxGx6Pr8glC5K7re.jpg" alt="">'},
    { name: 'banana', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/channels4_profile.jpg" alt="">'},
    { name: 'grape', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/HD-wallpaper-flores-flor-branca-flowers-gotas-de-chuva.jpg" alt="">'},
    { name: 'kiwi', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/henryy.png" alt="">'},
    { name: 'lemon', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/images.jpg" alt="">'},
    { name: 'strawberry', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/IMG_1117.jpeg" alt="">'},
    { name: 'orange', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/IMG_1118.jpeg" alt="">'},
    { name: 'watermelon', emoji: '<img src="./images/i.webp" alt="">' , texto: '<img src="./images/pombo.jpg" alt="">'},
];

// Duplica o array para criar os pares (12 cartas no total)
let cards = [...cardArray, ...cardArray]; 

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;

// A função disableCards que você usa DEVE ser a seguinte (sem a redefinição no início do código):
function disableCards() {
    // Remove o event listener para travar as cartas viradas
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    resetBoard();
    // Adicione AQUI a chamada para checkGameEnd
    checkGameEnd(); 
}

// Função para mostrar tela de parabéns
function showCongratulations() {
    const overlay = document.createElement('div');
    overlay.className = 'congrats-overlay';
    overlay.innerHTML = `
        <div class="congrats-message">
            <h2>Parabéns!</h2>
            <p>Você encontrou todos os pares!</p>
            <button id="restart-btn">Jogar novamente</button>
        </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('restart-btn').onclick = () => {
        overlay.remove();
        shuffle(); // Chama a função para embaralhar e reiniciar
    };
}

// Adiciona verificação de fim de jogo
function checkGameEnd() {
    // Seleciona todas as cartas que estão viradas (com a classe 'flip')
    const flippedCards = document.querySelectorAll('.memory-card.flip'); 
    
    // Verifica se a quantidade de cartas viradas é igual ao total de cartas
    if (flippedCards.length === cards.length) { 
        setTimeout(showCongratulations, 500);
    }
}

/**
 * 1. Função para criar o elemento HTML da carta
 */
function createCardElement(card) {
    const element = document.createElement('div');
    element.classList.add('memory-card');
    element.dataset.name = card.name;
    
    // Face frontal (emoji)
    const frontFace = document.createElement('div');
    frontFace.classList.add('front-face');
    frontFace.innerHTML = card.emoji;

    // Verso da carta (símbolo de ponto de interrogação)
    const backFace = document.createElement('div');
    backFace.classList.add('back-face');
    backFace.innerHTML = card.texto; // Pode ser um ícone ou símbolo de sua escolha

    element.appendChild(frontFace);
    element.appendChild(backFace);
    
    element.addEventListener('click', flipCard);
    
    return element;
}

/**
 * 2. Função para embaralhar as cartas (Algoritmo Fisher-Yates)
 */
function shuffle() {
    // Embaralha o array de cartas
    let currentIndex = cards.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [cards[currentIndex], cards[randomIndex]] = [
            cards[randomIndex], cards[currentIndex]
        ];
    }

    // Limpa o tabuleiro e recria as cartas na ordem embaralhada
    memoryGame.innerHTML = '';
    cards.forEach(card => {
        const cardElement = createCardElement(card);
        memoryGame.appendChild(cardElement);
    });
}

/**
 * 3. Função para virar uma carta
 */
function flipCard() {
    if (lockBoard) return; // Se o tabuleiro estiver bloqueado, ignora o clique
    if (this === firstCard) return; // Ignora o clique na mesma carta duas vezes
    
    this.classList.add('flip');
    
    if (!hasFlippedCard) {
        // Primeira carta virada
        hasFlippedCard = true;
        firstCard = this;
        return;
    }
    
    // Segunda carta virada
    secondCard = this;
    
    checkForMatch(); // Chama a função de checagem
}

/**
 * 4. Função para checar se as duas cartas viradas são um par
 */
function checkForMatch() {
    let isMatch = firstCard.dataset.name === secondCard.dataset.name;
    
    isMatch ? disableCards() : unflipCards();
}

/**
 * 5. Função executada se o par for encontrado (Match)
 */
function disableCards() {
    // Remove o event listener para travar as cartas viradas
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    resetBoard();
}

/**
 * 6. Função executada se o par NÃO for encontrado (Mismatch)
 */
function unflipCards() {
    lockBoard = true; // Bloqueia o tabuleiro para prevenir mais cliques
    
    setTimeout(() => {
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');
        
        resetBoard();
    }, 1000); // Vira de volta após 1 segundo
}

/**
 * 7. Função para resetar as variáveis de controle
 */
function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

// Inicia o jogo embaralhando as cartas ao carregar a página
shuffle();