const converter = new UnitConverter();

function showConverter(type) {
    // Ocultar todos los conversores
    document.querySelectorAll('.converter').forEach(conv => {
        conv.classList.remove('active');
    });

    // Mostrar el conversor seleccionado
    document.getElementById(type).classList.add('active');

    // Actualizar tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
}

function convert(type) {
    converter.convert(type);
}

function swapUnits(type) {
    converter.swapUnits(type);
}

function quickConvert(type, value, from, to) {
    converter.quickConvert(type, value, from, to);
}

function clearHistory() {
    converter.clearHistory();
}

// Crear conversores adicionales dinámicamente
document.addEventListener('DOMContentLoaded', () => {
    const additionalConverters = {
        volume: {
            units: [
                { value: 'l', label: 'Litro (l)' },
                { value: 'ml', label: 'Mililitro (ml)' },
                { value: 'gal', label: 'Galón (gal)' },
                { value: 'qt', label: 'Cuarto (qt)' },
                { value: 'pt', label: 'Pinta (pt)' },
                { value: 'cup', label: 'Taza (cup)' },
                { value: 'fl_oz', label: 'Onza líquida (fl oz)' },
                { value: 'm3', label: 'Metro cúbico (m³)' }
            ]
        },
        speed: {
            units: [
                { value: 'mps', label: 'Metro/segundo (m/s)' },
                { value: 'kmh', label: 'Kilómetro/hora (km/h)' },
                { value: 'mph', label: 'Milla/hora (mph)' },
                { value: 'fps', label: 'Pie/segundo (ft/s)' },
                { value: 'knot', label: 'Nudo (knot)' }
            ]
        },
        time: {
            units: [
                { value: 's', label: 'Segundo (s)' },
                { value: 'min', label: 'Minuto (min)' },
                { value: 'h', label: 'Hora (h)' },
                { value: 'day', label: 'Día' },
                { value: 'week', label: 'Semana' },
                { value: 'month', label: 'Mes' },
                { value: 'year', label: 'Año' }
            ]
        },
        energy: {
            units: [
                { value: 'j', label: 'Julio (J)' },
                { value: 'kj', label: 'Kilojulio (kJ)' },
                { value: 'cal', label: 'Caloría (cal)' },
                { value: 'kcal', label: 'Kilocaloría (kcal)' },
                { value: 'wh', label: 'Vatio-hora (Wh)' },
                { value: 'kwh', label: 'Kilovatio-hora (kWh)' },
                { value: 'btu', label: 'BTU' }
            ]
        }
    };

    // Crear conversores adicionales dinámicamente
    Object.keys(additionalConverters).forEach(type => {
        if (!document.getElementById(type)) {
            const converterDiv = document.createElement('div');
            converterDiv.id = type;
            converterDiv.className = 'converter';
            
            const units = additionalConverters[type].units;
            const firstUnit = units[0];
            const secondUnit = units[1] || units[0];
            
            converterDiv.innerHTML = `
                <div class="converter-grid">
                    <div class="input-group">
                        <label>Desde:</label>
                        <select id="${type}-from">
                            ${units.map(unit => `<option value="${unit.value}">${unit.label}</option>`).join('')}
                        </select>
                        <input type="number" id="${type}-input" placeholder="Ingresa valor" oninput="convert('${type}')">
                    </div>
                    
                    <button class="swap-btn" onclick="swapUnits('${type}')">⇄</button>
                    
                    <div class="input-group">
                        <label>Hacia:</label>
                        <select id="${type}-to" onchange="convert('${type}')">
                            ${units.map(unit => `<option value="${unit.value}" ${unit.value === secondUnit.value ? 'selected' : ''}>${unit.label}</option>`).join('')}
                        </select>
                        <input type="number" id="${type}-result" readonly>
                    </div>
                </div>
            `;
            
            document.querySelector('.container').insertBefore(converterDiv, document.getElementById('history-section'));
        }
    });
});