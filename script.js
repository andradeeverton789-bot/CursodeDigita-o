// --- CONFIGURAÇÃO DOS NÍVEIS ---
// 20 níveis: textos transformados em parágrafos que crescem a cada nível.
// O tempo diminui de 5 em 5 segundos a cada 3 níveis, chegando ao desafio extremo de 30s.
const levelsData = [
    { id: 1, text: "O sapo não lava o pé.", timeLimit: 60 },
    { id: 2, text: "A rosa é muito bonita, perfumada e vermelha.", timeLimit: 60 },
    { id: 3, text: "A formiga corta a folha e carrega para o formigueiro.", timeLimit: 60 },
    { id: 4, text: "Borboletinha está na cozinha fazendo chocolate doce para a madrinha.", timeLimit: 55 },
    { id: 5, text: "O cravo brigou com a rosa debaixo de uma sacada. O cravo saiu ferido e a rosa chorou.", timeLimit: 55 },
    { id: 6, text: "Atirei o pau no gato, mas o gato não morreu. Dona Chica admirou-se com o berro do gato.", timeLimit: 55 },
    { id: 7, text: "Era uma vez um gato xadrez. Caiu da janela e foi só uma vez. Quem quiser que conte de novo.", timeLimit: 50 },
    { id: 8, text: "A dona aranha subiu pela parede. Veio a chuva forte e a derrubou. O sol já vem surgindo e ela continua a subir.", timeLimit: 50 },
    { id: 9, text: "O rato roeu a roupa do rei de Roma. A rainha com raiva resolveu remendar. O rato fugiu para o buraco assustado.", timeLimit: 50 },
    { id: 10, text: "Três pratos de trigo para três tigres tristes comerem na linda tarde de outono. Os tigres ficaram felizes e dormiram.", timeLimit: 45 },
    { id: 11, text: "João e Maria deixaram migalhas de pão pelo caminho para não se perderem na floresta escura, mas os pássaros comeram tudo.", timeLimit: 45 },
    { id: 12, text: "A Branca de Neve comeu a maçã envenenada e caiu num sono profundo. Os sete anões choraram muito até o príncipe chegar.", timeLimit: 45 },
    { id: 13, text: "O Chapeuzinho Vermelho caminhava alegremente pela floresta para levar doces, bolos e frutas deliciosas para a sua avó doente.", timeLimit: 40 },
    { id: 14, text: "Os três porquinhos construíram casas para se protegerem. O primeiro fez de palha, o segundo de madeira e o terceiro de tijolos fortes.", timeLimit: 40 },
    { id: 15, text: "Pinóquio era um boneco de madeira feito pelo bondoso Gepeto. Ele sonhava em ser um menino de verdade, mas o seu nariz crescia ao mentir.", timeLimit: 40 },
    { id: 16, text: "O Patinho Feio sofria muito porque era diferente dos seus irmãos. Ele fugiu e passou por muitos perigos até descobrir que era um belo cisne.", timeLimit: 35 },
    { id: 17, text: "Alice estava sentada debaixo de uma árvore quando viu um coelho branco com um relógio. Curiosa, ela correu atrás dele e caiu num buraco profundo.", timeLimit: 35 },
    { id: 18, text: "Peter Pan é o menino mágico que se recusa a crescer. Ele vive na fantástica Terra do Nunca junto com a fada Sininho e luta contra o Capitão Gancho.", timeLimit: 35 },
    { id: 19, text: "Num reino muito distante, um valente cavaleiro montou no seu cavalo branco para salvar a princesa que estava presa na torre mais alta de um castelo assombrado. O castelo era guardado por um grande dragão cuspidor de fogo.", timeLimit: 30 },
    { id: 20, text: "O Pequeno Príncipe vivia feliz no seu pequeno asteroide com a sua única e orgulhosa flor vermelha. Um dia, decidiu viajar pelo universo e visitou vários planetas interessantes até chegar à Terra. Lá, ele encontrou uma raposa muito sábia que lhe ensinou o valioso segredo da amizade.", timeLimit: 30 }
];

// --- ESTADO DO JOGO ---
let currentUser = "";
let unlockedLevel = 1; // Começa apenas com o nível 1 desbloqueado
let currentLevelIndex = 0;
let currentCharIndex = 0;
let errorsInRow = 0;
let timerInterval;
let timeElapsed = 0;
let gameActive = false;

// --- ELEMENTOS DO ECRÃ (DOM) ---
const screens = {
    login: document.getElementById('login-screen'),
    levels: document.getElementById('level-screen'),
    game: document.getElementById('game-screen')
};
const displayName = document.getElementById('display-name');
const headerInfo = document.getElementById('header-info');
const levelsGrid = document.getElementById('levels-grid');
const textDisplay = document.getElementById('text-display');
const hintBox = document.getElementById('hint-box');
const hintText = document.getElementById('hint-text');
const timerDisplay = document.getElementById('timer');
const timeGoalDisplay = document.getElementById('time-goal');
const currentLvlDisplay = document.getElementById('current-level-display');

// --- FUNÇÕES DE NAVEGAÇÃO ---

function login() {
    const nameInput = document.getElementById('username-input');
    if (nameInput.value.trim() !== "") {
        currentUser = nameInput.value;
        displayName.innerText = currentUser;
        headerInfo.classList.remove('hidden');
        switchScreen('levels');
        renderLevels();
    } else {
        alert("Por favor, digite o seu nome!");
    }
}

function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active', 'hidden'));
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
    screens[screenName].classList.add('active');
}

function goToMenu() {
    stopGame();
    switchScreen('levels');
    renderLevels();
}

// --- LÓGICA DOS NÍVEIS ---

function renderLevels() {
    levelsGrid.innerHTML = "";
    levelsData.forEach((level, index) => {
        const btn = document.createElement('div');
        btn.classList.add('level-btn');
        btn.innerText = `Nível ${level.id}`;
        
        // Verifica se o nível está bloqueado
        if (level.id > unlockedLevel) {
            btn.classList.add('locked');
            btn.innerHTML += " 🔒";
        } else {
            btn.onclick = () => startLevel(index);
        }
        levelsGrid.appendChild(btn);
    });
}

// --- LÓGICA DO JOGO ---

function startLevel(index) {
    currentLevelIndex = index;
    const level = levelsData[index];
    
    // Repor variáveis
    currentCharIndex = 0;
    errorsInRow = 0;
    timeElapsed = 0;
    gameActive = true;
    hintBox.classList.add('hidden');
    
    // Atualizar a interface (UI)
    currentLvlDisplay.innerText = level.id;
    timeGoalDisplay.innerText = level.timeLimit;
    timerDisplay.innerText = "00:00";
    
    renderText(level.text);
    switchScreen('game');
    
    // Iniciar o Temporizador
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeElapsed++;
        const minutes = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
        const seconds = (timeElapsed % 60).toString().padStart(2, '0');
        timerDisplay.innerText = `${minutes}:${seconds}`;
        
        // Parar o jogo se atingir o limite de tempo
        if (timeElapsed > level.timeLimit) {
            finishLevel(false);
        }
    }, 1000);
}

function renderText(text) {
    textDisplay.innerHTML = "";
    text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.innerText = char;
        span.classList.add('char');
        if (index === 0) span.classList.add('current');
        textDisplay.appendChild(span);
    });
}

function stopGame() {
    gameActive = false;
    clearInterval(timerInterval);
}

// --- ESCUTAR O TECLADO ---

document.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    
    // Ignorar teclas de sistema e a tecla de acento isolada (Dead/Process)
    if (e.key === "Dead" || e.key === "Process") return; 
    if (e.key.length > 1 && e.key !== "Backspace") return;
    
    handleTyping(e);
});

function handleTyping(e) {
    const text = levelsData[currentLevelIndex].text;
    const charSpans = textDisplay.querySelectorAll('.char');
    const expectedChar = text[currentCharIndex];
    
    if (e.key === expectedChar) {
        // Acertou
        charSpans[currentCharIndex].classList.remove('current', 'incorrect');
        charSpans[currentCharIndex].classList.add('correct');
        
        errorsInRow = 0;
        hintBox.classList.add('hidden');
        
        currentCharIndex++;
        if (currentCharIndex < text.length) {
            charSpans[currentCharIndex].classList.add('current');
        } else {
            finishLevel(true); // Terminou o nível com sucesso
        }
    } else {
        // Errou
        errorsInRow++;
        charSpans[currentCharIndex].classList.add('incorrect');
        
        // Se errar 2 vezes seguidas
        if (errorsInRow >= 2) {
            showHint(expectedChar);
        }
    }
}

// --- SISTEMA DE DICAS ---

function showHint(char) {
    let hint = "";
    const lowerChar = char.toLowerCase();
    
    if ("qaz1".includes(lowerChar)) hint = "Use o dedo mínimo esquerdo (Mindinho) 🖐️";
    else if ("wsx2".includes(lowerChar)) hint = "Use o dedo anelar esquerdo 🖐️";
    else if ("edc3".includes(lowerChar)) hint = "Use o dedo médio esquerdo 🖐️";
    else if ("rfvtgb45".includes(lowerChar)) hint = "Use o dedo indicador esquerdo ☝️";
    else if ("space".includes(lowerChar) || char === " ") hint = "Use o polegar na barra de espaço 👍";
    else if ("yhnujm67".includes(lowerChar)) hint = "Use o dedo indicador direito ☝️";
    else if ("ik,8".includes(lowerChar)) hint = "Use o dedo médio direito 🖐️";
    else if ("ol.9".includes(lowerChar)) hint = "Use o dedo anelar direito 🖐️";
    else if ("ãáàâéèêíìîóòôõúùûç".includes(lowerChar)) hint = "Atenção: Aperte primeiro o acento e depois a letra! ⌨️";
    else hint = "Use o dedo mínimo direito (Mindinho) 🖐️";

    hintText.innerText = `Para digitar "${char}": ${hint}`;
    hintBox.classList.remove('hidden');
}

// --- FINALIZAR O NÍVEL ---

function finishLevel(success) {
    stopGame();
    const limit = levelsData[currentLevelIndex].timeLimit;
    const messageArea = document.getElementById('message-area');
    
    if (success && timeElapsed <= limit) {
        messageArea.innerHTML = `<h2 style="color:green">Parabéns! 🎉</h2><p>Completou em ${timeElapsed} segundos.</p>`;
        
        // Desbloqueia o próximo nível se necessário
        if (currentLevelIndex + 1 === unlockedLevel && unlockedLevel < 20) {
            unlockedLevel++;
        }
        
        setTimeout(() => {
            messageArea.innerHTML = "";
            goToMenu();
        }, 3000);
        
    } else {
        alert(`O tempo esgotou-se! Tinha apenas ${limit} segundos. Concentre-se e tente novamente!`);
        startLevel(currentLevelIndex);
    }
}