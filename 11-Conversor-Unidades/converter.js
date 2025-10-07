class UnitConverter {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('conversion-history')) || [];
        this.conversions = {
            length: {
                m: 1,
                km: 0.001,
                cm: 100,
                mm: 1000,
                in: 39.3701,
                ft: 3.28084,
                yd: 1.09361,
                mi: 0.000621371
            },
            weight: {
                kg: 1,
                g: 1000,
                lb: 2.20462,
                oz: 35.274,
                t: 0.001,
                st: 0.157473
            },
            area: {
                m2: 1,
                km2: 0.000001,
                cm2: 10000,
                ft2: 10.7639,
                in2: 1550,
                ha: 0.0001,
                ac: 0.000247105
            },
            volume: {
                l: 1,
                ml: 1000,
                gal: 0.264172,
                qt: 1.05669,
                pt: 2.11338,
                cup: 4.22675,
                fl_oz: 33.814,
                m3: 0.001
            },
            speed: {
                mps: 1,
                kmh: 3.6,
                mph: 2.23694,
                fps: 3.28084,
                knot: 1.94384
            },
            time: {
                s: 1,
                min: 1/60,
                h: 1/3600,
                day: 1/86400,
                week: 1/604800,
                month: 1/2629746,
                year: 1/31556952
            },
            energy: {
                j: 1,
                kj: 0.001,
                cal: 0.239006,
                kcal: 0.000239006,
                wh: 0.000277778,
                kwh: 2.77778e-7,
                btu: 0.000947817
            }
        };
        this.updateHistory();
    }

    convert(type) {
        const input = document.getElementById(`${type}-input`).value;
        const fromUnit = document.getElementById(`${type}-from`).value;
        const toUnit = document.getElementById(`${type}-to`).value;
        const resultField = document.getElementById(`${type}-result`);

        if (!input || input === '') {
            resultField.value = '';
            return;
        }

        let result;
        if (type === 'temperature') {
            result = this.convertTemperature(parseFloat(input), fromUnit, toUnit);
        } else {
            const baseValue = parseFloat(input) / this.conversions[type][fromUnit];
            result = baseValue * this.conversions[type][toUnit];
        }

        resultField.value = this.formatResult(result);
        
        if (input && result) {
            this.addToHistory(input, fromUnit, result, toUnit, type);
        }
    }

    convertTemperature(value, from, to) {
        // Convertir a Celsius primero
        let celsius;
        switch (from) {
            case 'c': celsius = value; break;
            case 'f': celsius = (value - 32) * 5/9; break;
            case 'k': celsius = value - 273.15; break;
            case 'r': celsius = (value - 491.67) * 5/9; break;
        }

        // Convertir de Celsius a la unidad destino
        switch (to) {
            case 'c': return celsius;
            case 'f': return celsius * 9/5 + 32;
            case 'k': return celsius + 273.15;
            case 'r': return celsius * 9/5 + 491.67;
        }
    }

    formatResult(result) {
        if (Math.abs(result) >= 1000000 || (Math.abs(result) < 0.001 && result !== 0)) {
            return result.toExponential(6);
        }
        return parseFloat(result.toFixed(8)).toString();
    }

    swapUnits(type) {
        const fromSelect = document.getElementById(`${type}-from`);
        const toSelect = document.getElementById(`${type}-to`);
        const fromInput = document.getElementById(`${type}-input`);
        const toInput = document.getElementById(`${type}-result`);

        // Intercambiar valores de los selects
        const tempValue = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = tempValue;

        // Intercambiar valores de los inputs
        const tempInput = fromInput.value;
        fromInput.value = toInput.value;
        toInput.value = tempInput;

        // Reconvertir
        this.convert(type);
    }

    quickConvert(type, value, from, to) {
        document.getElementById(`${type}-input`).value = value;
        document.getElementById(`${type}-from`).value = from;
        document.getElementById(`${type}-to`).value = to;
        this.convert(type);
    }

    addToHistory(inputValue, fromUnit, resultValue, toUnit, type) {
        const conversion = {
            input: inputValue,
            from: fromUnit,
            result: this.formatResult(resultValue),
            to: toUnit,
            type: type,
            timestamp: new Date().toLocaleString()
        };

        this.history.unshift(conversion);
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }

        localStorage.setItem('conversion-history', JSON.stringify(this.history));
        this.updateHistory();
    }

    updateHistory() {
        const historySection = document.getElementById('history-section');
        const historyContainer = document.getElementById('conversion-history');

        if (this.history.length === 0) {
            historySection.style.display = 'none';
            return;
        }

        historySection.style.display = 'block';
        historyContainer.innerHTML = this.history.slice(0, 10).map(item => `
            <div class="history-item">
                <div class="history-conversion">
                    ${item.input} ${item.from} = ${item.result} ${item.to}
                </div>
                <div class="history-time">${item.timestamp}</div>
            </div>
        `).join('');
    }

    clearHistory() {
        if (confirm('¿Estás seguro de limpiar todo el historial?')) {
            this.history = [];
            localStorage.removeItem('conversion-history');
            this.updateHistory();
        }
    }
}