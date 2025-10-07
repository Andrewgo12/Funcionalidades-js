const UNITS_DATA = {
    length: {
        m: { name: 'Metro', symbol: 'm', factor: 1 },
        km: { name: 'Kilómetro', symbol: 'km', factor: 0.001 },
        cm: { name: 'Centímetro', symbol: 'cm', factor: 100 },
        mm: { name: 'Milímetro', symbol: 'mm', factor: 1000 },
        in: { name: 'Pulgada', symbol: 'in', factor: 39.3701 },
        ft: { name: 'Pie', symbol: 'ft', factor: 3.28084 },
        yd: { name: 'Yarda', symbol: 'yd', factor: 1.09361 },
        mi: { name: 'Milla', symbol: 'mi', factor: 0.000621371 }
    },
    weight: {
        kg: { name: 'Kilogramo', symbol: 'kg', factor: 1 },
        g: { name: 'Gramo', symbol: 'g', factor: 1000 },
        lb: { name: 'Libra', symbol: 'lb', factor: 2.20462 },
        oz: { name: 'Onza', symbol: 'oz', factor: 35.274 },
        t: { name: 'Tonelada', symbol: 't', factor: 0.001 },
        st: { name: 'Stone', symbol: 'st', factor: 0.157473 }
    },
    temperature: {
        c: { name: 'Celsius', symbol: '°C' },
        f: { name: 'Fahrenheit', symbol: '°F' },
        k: { name: 'Kelvin', symbol: 'K' },
        r: { name: 'Rankine', symbol: '°R' }
    },
    area: {
        m2: { name: 'Metro cuadrado', symbol: 'm²', factor: 1 },
        km2: { name: 'Kilómetro cuadrado', symbol: 'km²', factor: 0.000001 },
        cm2: { name: 'Centímetro cuadrado', symbol: 'cm²', factor: 10000 },
        ft2: { name: 'Pie cuadrado', symbol: 'ft²', factor: 10.7639 },
        in2: { name: 'Pulgada cuadrada', symbol: 'in²', factor: 1550 },
        ha: { name: 'Hectárea', symbol: 'ha', factor: 0.0001 },
        ac: { name: 'Acre', symbol: 'ac', factor: 0.000247105 }
    },
    volume: {
        l: { name: 'Litro', symbol: 'l', factor: 1 },
        ml: { name: 'Mililitro', symbol: 'ml', factor: 1000 },
        gal: { name: 'Galón', symbol: 'gal', factor: 0.264172 },
        qt: { name: 'Cuarto', symbol: 'qt', factor: 1.05669 },
        pt: { name: 'Pinta', symbol: 'pt', factor: 2.11338 },
        cup: { name: 'Taza', symbol: 'cup', factor: 4.22675 },
        fl_oz: { name: 'Onza líquida', symbol: 'fl oz', factor: 33.814 },
        m3: { name: 'Metro cúbico', symbol: 'm³', factor: 0.001 }
    },
    speed: {
        mps: { name: 'Metro por segundo', symbol: 'm/s', factor: 1 },
        kmh: { name: 'Kilómetro por hora', symbol: 'km/h', factor: 3.6 },
        mph: { name: 'Milla por hora', symbol: 'mph', factor: 2.23694 },
        fps: { name: 'Pie por segundo', symbol: 'ft/s', factor: 3.28084 },
        knot: { name: 'Nudo', symbol: 'knot', factor: 1.94384 }
    },
    time: {
        s: { name: 'Segundo', symbol: 's', factor: 1 },
        min: { name: 'Minuto', symbol: 'min', factor: 1/60 },
        h: { name: 'Hora', symbol: 'h', factor: 1/3600 },
        day: { name: 'Día', symbol: 'día', factor: 1/86400 },
        week: { name: 'Semana', symbol: 'sem', factor: 1/604800 },
        month: { name: 'Mes', symbol: 'mes', factor: 1/2629746 },
        year: { name: 'Año', symbol: 'año', factor: 1/31556952 }
    },
    energy: {
        j: { name: 'Julio', symbol: 'J', factor: 1 },
        kj: { name: 'Kilojulio', symbol: 'kJ', factor: 0.001 },
        cal: { name: 'Caloría', symbol: 'cal', factor: 0.239006 },
        kcal: { name: 'Kilocaloría', symbol: 'kcal', factor: 0.000239006 },
        wh: { name: 'Vatio-hora', symbol: 'Wh', factor: 0.000277778 },
        kwh: { name: 'Kilovatio-hora', symbol: 'kWh', factor: 2.77778e-7 },
        btu: { name: 'BTU', symbol: 'BTU', factor: 0.000947817 }
    }
};