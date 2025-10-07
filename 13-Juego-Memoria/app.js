// Inicializar juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const game = new MemoryGame();
    
    // Hacer la instancia del juego accesible globalmente para debugging
    window.memoryGame = game;
    
    // Agregar eventos de teclado
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'n':
            case 'N':
                if (e.ctrlKey) {
                    e.preventDefault();
                    game.newGame();
                }
                break;
                
            case ' ':
                e.preventDefault();
                game.togglePause();
                break;
                
            case 'h':
            case 'H':
                if (e.ctrlKey) {
                    e.preventDefault();
                    game.showHint();
                }
                break;
                
            case 'm':
            case 'M':
                if (e.ctrlKey) {
                    e.preventDefault();
                    game.toggleSound();
                }
                break;
        }
    });
    
    // Mostrar atajos de teclado al usuario
    console.log('🎮 Atajos de teclado disponibles:');
    console.log('Ctrl+N: Nuevo juego');
    console.log('Espacio: Pausar/Reanudar');
    console.log('Ctrl+H: Mostrar pista');
    console.log('Ctrl+M: Activar/Desactivar sonido');
});