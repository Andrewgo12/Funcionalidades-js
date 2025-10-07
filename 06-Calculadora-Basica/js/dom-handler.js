class DOMHandler {
    constructor() {
        this.display = document.getElementById('display');
        this.historyContainer = document.getElementById('history');
    }

    updateDisplay(value) {
        this.display.textContent = value;
    }

    updateHistory(history) {
        if (history.length === 0) {
            this.historyContainer.innerHTML = '<div class="history__placeholder">Historial de operaciones</div>';
            return;
        }

        this.historyContainer.innerHTML = history
            .map(operation => `<div class="history__item">${operation}</div>`)
            .join('');
    }

    attachEventListeners(calculator, errorHandler) {
        document.addEventListener('click', (e) => {
            if (!e.target.matches('button')) return;

            const { action, value } = e.target.dataset;

            try {
                if (action === 'clear') {
                    calculator.clear();
                } else if (action === 'backspace') {
                    calculator.backspace();
                } else if (action === 'calculate') {
                    calculator.performCalculation();
                } else if (e.target.classList.contains('button--number')) {
                    calculator.inputNumber(value);
                } else if (e.target.classList.contains('button--operator')) {
                    calculator.inputOperator(value);
                }

                this.updateDisplay(calculator.currentValue);
                this.updateHistory(calculator.getHistory());
            } catch (error) {
                errorHandler.handleError(error);
            }
        });

        // Soporte para teclado
        document.addEventListener('keydown', (e) => {
            try {
                if (e.key >= '0' && e.key <= '9' || e.key === '.') {
                    calculator.inputNumber(e.key);
                } else if (['+', '-', '*', '/'].includes(e.key)) {
                    calculator.inputOperator(e.key);
                } else if (e.key === 'Enter' || e.key === '=') {
                    calculator.performCalculation();
                } else if (e.key === 'Escape') {
                    calculator.clear();
                } else if (e.key === 'Backspace') {
                    calculator.backspace();
                }

                this.updateDisplay(calculator.currentValue);
                this.updateHistory(calculator.getHistory());
            } catch (error) {
                errorHandler.handleError(error);
            }
        });
    }
}