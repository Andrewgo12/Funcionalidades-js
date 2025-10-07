class ErrorHandler {
    constructor(domHandler) {
        this.domHandler = domHandler;
    }

    handleError(error) {
        console.error('Error en la calculadora:', error);
        
        // Mostrar error en el display
        this.domHandler.updateDisplay('Error');
        
        // Limpiar después de 2 segundos
        setTimeout(() => {
            this.domHandler.updateDisplay('0');
        }, 2000);
    }

    handleDivisionByZero() {
        this.domHandler.updateDisplay('No se puede dividir por 0');
        setTimeout(() => {
            this.domHandler.updateDisplay('0');
        }, 2000);
    }
}