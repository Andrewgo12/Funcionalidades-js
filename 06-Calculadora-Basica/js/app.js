// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new Calculator();
    const domHandler = new DOMHandler();
    const errorHandler = new ErrorHandler(domHandler);
    
    // Configurar event listeners
    domHandler.attachEventListeners(calculator, errorHandler);
    
    console.log('Calculadora inicializada correctamente');
});