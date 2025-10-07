class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.gameTime = 0;
        this.gameInterval = null;
        this.isGameActive = false;
        this.difficulty = 'easy';
        this.soundEnabled = true;
        
        this.difficulties = {
            easy: { pairs: 6, gridClass: 'easy' },
            medium: { pairs: 8, gridClass: 'medium' },
            hard: { pairs: 12, gridClass: 'hard' }
        };
        
        this.emojis = [
            '🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎪', '🎸',
            '🚀', '🌟', '⭐', '🌙', '☀️', '🌈', '🔥', '💎',
            '🦄', '🐱', '🐶', '🐼', '🦊', '🐸', '🐙', '🦋'
        ];
        
        this.leaderboard = JSON.parse(localStorage.getItem('memory-game-leaderboard')) || [];
        
        this.init();
    }

    init() {
        this.createGameBoard();
        this.updateStats();
        this.renderLeaderboard();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Botones de dificultad
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setDifficulty(e.target.dataset.difficulty);
            });
        });

        // Botones de control
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        
        // Toggle de sonido
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
    }

    setDifficulty(difficulty) {
        if (this.isGameActive) {
            if (!confirm('¿Estás seguro de cambiar la dificultad? Se perderá el juego actual.')) {
                return;
            }
        }
        
        this.difficulty = difficulty;
        
        // Actualizar botones de dificultad
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');
        
        this.newGame();
    }

    createGameBoard() {
        const gameBoard = document.getElementById('game-board');
        const { pairs, gridClass } = this.difficulties[this.difficulty];
        
        // Limpiar tablero
        gameBoard.innerHTML = '';
        gameBoard.className = `game-board ${gridClass}`;
        
        // Crear cartas
        this.cards = [];
        const selectedEmojis = this.emojis.slice(0, pairs);
        const cardEmojis = [...selectedEmojis, ...selectedEmojis];
        
        // Mezclar cartas
        this.shuffleArray(cardEmojis);
        
        cardEmojis.forEach((emoji, index) => {
            const card = this.createCard(emoji, index);
            this.cards.push({
                element: card,
                emoji: emoji,
                id: index,
                isFlipped: false,
                isMatched: false
            });
            gameBoard.appendChild(card);
        });
    }

    createCard(emoji, id) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.id = id;
        
        card.innerHTML = `
            <div class="card-face card-front">?</div>
            <div class="card-face card-back">${emoji}</div>
        `;
        
        card.addEventListener('click', () => this.flipCard(id));
        
        return card;
    }

    flipCard(cardId) {
        if (!this.isGameActive || this.flippedCards.length >= 2) return;
        
        const card = this.cards[cardId];
        if (card.isFlipped || card.isMatched) return;
        
        // Iniciar juego si es la primera carta
        if (!this.startTime) {
            this.startGame();
        }
        
        // Voltear carta
        card.element.classList.add('flipped');
        card.isFlipped = true;
        this.flippedCards.push(card);
        
        this.playSound('flip');
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            setTimeout(() => this.checkMatch(), 1000);
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.emoji === card2.emoji) {
            // Coincidencia
            card1.isMatched = true;
            card2.isMatched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.matchedPairs++;
            this.playSound('match');
            
            if (this.matchedPairs === this.difficulties[this.difficulty].pairs) {
                this.endGame();
            }
        } else {
            // No coinciden
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
            card1.isFlipped = false;
            card2.isFlipped = false;
            
            this.playSound('miss');
        }
        
        this.flippedCards = [];
    }

    startGame() {
        this.isGameActive = true;
        this.startTime = Date.now();
        this.gameInterval = setInterval(() => {
            this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
            this.updateStats();
        }, 1000);
        
        document.getElementById('pause-btn').disabled = false;
        document.getElementById('hint-btn').disabled = false;
    }

    endGame() {
        this.isGameActive = false;
        clearInterval(this.gameInterval);
        
        this.playSound('win');
        
        // Calcular puntuación
        const score = this.calculateScore();
        
        // Guardar en leaderboard
        this.saveToLeaderboard(score);
        
        // Mostrar pantalla de fin de juego
        this.showGameOver(score);
        
        document.getElementById('pause-btn').disabled = true;
        document.getElementById('hint-btn').disabled = true;
    }

    calculateScore() {
        const baseScore = 1000;
        const timeBonus = Math.max(0, 300 - this.gameTime);
        const movesPenalty = this.moves * 10;
        const difficultyMultiplier = {
            easy: 1,
            medium: 1.5,
            hard: 2
        };
        
        return Math.round((baseScore + timeBonus - movesPenalty) * difficultyMultiplier[this.difficulty]);
    }

    saveToLeaderboard(score) {
        const entry = {
            score: score,
            time: this.gameTime,
            moves: this.moves,
            difficulty: this.difficulty,
            date: new Date().toLocaleDateString()
        };
        
        this.leaderboard.push(entry);
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10); // Top 10
        
        localStorage.setItem('memory-game-leaderboard', JSON.stringify(this.leaderboard));
        this.renderLeaderboard();
    }

    showGameOver(score) {
        const gameOverDiv = document.getElementById('game-over');
        
        document.getElementById('final-score').textContent = score;
        document.getElementById('final-time').textContent = this.formatTime(this.gameTime);
        document.getElementById('final-moves').textContent = this.moves;
        document.getElementById('final-difficulty').textContent = this.difficulty.toUpperCase();
        
        gameOverDiv.classList.add('show');
    }

    newGame() {
        // Reset game state
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.gameTime = 0;
        this.isGameActive = false;
        
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
        }
        
        // Ocultar pantalla de fin de juego
        document.getElementById('game-over').classList.remove('show');
        
        // Crear nuevo tablero
        this.createGameBoard();
        this.updateStats();
        
        document.getElementById('pause-btn').disabled = true;
        document.getElementById('hint-btn').disabled = true;
    }

    togglePause() {
        if (!this.isGameActive) return;
        
        const pauseBtn = document.getElementById('pause-btn');
        
        if (this.gameInterval) {
            // Pausar
            clearInterval(this.gameInterval);
            this.gameInterval = null;
            pauseBtn.textContent = '▶️ Reanudar';
            
            // Ocultar cartas
            this.cards.forEach(card => {
                if (!card.isMatched) {
                    card.element.style.visibility = 'hidden';
                }
            });
        } else {
            // Reanudar
            this.startTime = Date.now() - (this.gameTime * 1000);
            this.gameInterval = setInterval(() => {
                this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
                this.updateStats();
            }, 1000);
            pauseBtn.textContent = '⏸️ Pausar';
            
            // Mostrar cartas
            this.cards.forEach(card => {
                card.element.style.visibility = 'visible';
            });
        }
    }

    showHint() {
        if (!this.isGameActive || this.flippedCards.length > 0) return;
        
        // Encontrar dos cartas que coincidan y no estén emparejadas
        const unmatchedCards = this.cards.filter(card => !card.isMatched);
        const emojiGroups = {};
        
        unmatchedCards.forEach(card => {
            if (!emojiGroups[card.emoji]) {
                emojiGroups[card.emoji] = [];
            }
            emojiGroups[card.emoji].push(card);
        });
        
        // Encontrar un par disponible
        for (const emoji in emojiGroups) {
            if (emojiGroups[emoji].length >= 2) {
                const [card1, card2] = emojiGroups[emoji];
                
                // Mostrar brevemente las cartas
                card1.element.classList.add('flipped');
                card2.element.classList.add('flipped');
                
                setTimeout(() => {
                    card1.element.classList.remove('flipped');
                    card2.element.classList.remove('flipped');
                }, 1500);
                
                // Penalizar por usar pista
                this.moves += 2;
                this.updateStats();
                break;
            }
        }
    }

    updateStats() {
        document.getElementById('time-value').textContent = this.formatTime(this.gameTime);
        document.getElementById('moves-value').textContent = this.moves;
        document.getElementById('pairs-value').textContent = 
            `${this.matchedPairs}/${this.difficulties[this.difficulty].pairs}`;
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    renderLeaderboard() {
        const leaderboardList = document.getElementById('leaderboard-list');
        
        if (this.leaderboard.length === 0) {
            leaderboardList.innerHTML = '<div style="text-align: center; opacity: 0.7;">No hay puntuaciones aún</div>';
            return;
        }
        
        leaderboardList.innerHTML = this.leaderboard.map((entry, index) => `
            <div class="leaderboard-item">
                <div class="leaderboard-rank">#${index + 1}</div>
                <div class="leaderboard-info">
                    <div><strong>${entry.score}</strong> puntos</div>
                    <div style="font-size: 0.8rem; opacity: 0.8;">
                        ${entry.difficulty.toUpperCase()} • ${entry.moves} movimientos • ${entry.date}
                    </div>
                </div>
                <div class="leaderboard-time">${this.formatTime(entry.time)}</div>
            </div>
        `).join('');
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const soundBtn = document.getElementById('sound-toggle');
        soundBtn.textContent = this.soundEnabled ? '🔊' : '🔇';
    }

    playSound(type) {
        if (!this.soundEnabled) return;
        
        // Crear sonidos simples usando Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        switch (type) {
            case 'flip':
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.1);
                break;
                
            case 'match':
                oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.3);
                break;
                
            case 'miss':
                oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.2);
                break;
                
            case 'win':
                // Secuencia de victoria
                [1000, 1200, 1400, 1600].forEach((freq, index) => {
                    setTimeout(() => {
                        const osc = audioContext.createOscillator();
                        const gain = audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(audioContext.destination);
                        osc.frequency.setValueAtTime(freq, audioContext.currentTime);
                        gain.gain.setValueAtTime(0.2, audioContext.currentTime);
                        osc.start();
                        osc.stop(audioContext.currentTime + 0.3);
                    }, index * 200);
                });
                break;
        }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}