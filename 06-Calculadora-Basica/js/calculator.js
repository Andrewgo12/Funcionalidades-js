class Calculator {
    constructor() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.history = [];
    }

    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentValue = num;
            this.waitingForOperand = false;
        } else {
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }
    }

    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue === '') {
            this.previousValue = inputValue;
        } else if (this.operator) {
            const currentValue = this.previousValue || 0;
            const newValue = this.calculate(currentValue, inputValue, this.operator);

            this.currentValue = String(newValue);
            this.previousValue = newValue;
        }

        this.waitingForOperand = true;
        this.operator = nextOperator;
    }

    calculate(firstOperand, secondOperand, operator) {
        switch (operator) {
            case '+':
                return firstOperand + secondOperand;
            case '-':
                return firstOperand - secondOperand;
            case '*':
                return firstOperand * secondOperand;
            case '/':
                return secondOperand !== 0 ? firstOperand / secondOperand : 0;
            default:
                return secondOperand;
        }
    }

    performCalculation() {
        const inputValue = parseFloat(this.currentValue);

        if (this.previousValue !== '' && this.operator) {
            const newValue = this.calculate(this.previousValue, inputValue, this.operator);
            
            // Agregar al historial
            const operation = `${this.previousValue} ${this.operator} ${inputValue} = ${newValue}`;
            this.addToHistory(operation);
            
            this.currentValue = String(newValue);
            this.previousValue = '';
            this.operator = null;
            this.waitingForOperand = true;
        }
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.waitingForOperand = false;
    }

    backspace() {
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
    }

    addToHistory(operation) {
        this.history.unshift(operation);
        if (this.history.length > 10) {
            this.history.pop();
        }
    }

    getHistory() {
        return this.history;
    }
}