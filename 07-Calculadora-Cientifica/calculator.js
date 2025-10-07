/**
 * Calculadora Científica Avanzada
 */
class CalculadoraCientifica {
    constructor() {
        this.pantalla = document.getElementById('pantalla');
        this.expresion = document.getElementById('expresion');
        this.historial = document.getElementById('historial');
        this.expresionActual = '';
        this.resultado = '0';
        this.memoria = 0;
        this.modoAngulo = 'deg'; // deg o rad
        this.historialOperaciones = [];
    }

    // Actualizar pantalla
    actualizarPantalla() {
        this.pantalla.textContent = this.resultado;
        this.expresion.textContent = this.expresionActual;
    }

    // Agregar a la expresión
    agregar(valor) {
        if (this.resultado === 'Error') {
            this.limpiar();
        }
        
        this.expresionActual += valor;
        this.actualizarPantalla();
    }

    // Agregar constante
    agregarConstante(constante) {
        const valor = constante === 'π' ? Math.PI : Math.E;
        this.expresionActual += valor;
        this.actualizarPantalla();
    }

    // Cambiar signo
    cambiarSigno() {
        if (this.expresionActual) {
            this.expresionActual = `-(${this.expresionActual})`;
            this.actualizarPantalla();
        }
    }

    // Calcular expresión
    calcular() {
        try {
            if (!this.expresionActual) return;
            
            let expresion = this.expresionActual;
            
            // Reemplazar funciones matemáticas
            expresion = this.preprocesarExpresion(expresion);
            
            // Evaluar expresión
            const resultado = this.evaluarExpresion(expresion);
            
            if (!isFinite(resultado)) {
                throw new Error('Resultado no válido');
            }
            
            this.agregarAlHistorial(this.expresionActual, resultado);
            this.resultado = this.formatearResultado(resultado);
            this.expresionActual = '';
            
        } catch (error) {
            this.resultado = 'Error';
            console.error('Error en cálculo:', error.message);
        }
        
        this.actualizarPantalla();
    }

    // Preprocesar expresión para funciones matemáticas
    preprocesarExpresion(expresion) {
        // Reemplazar operadores y funciones
        expresion = expresion.replace(/\^/g, '**');
        expresion = expresion.replace(/π/g, Math.PI);
        expresion = expresion.replace(/e/g, Math.E);
        
        // Funciones trigonométricas
        expresion = expresion.replace(/sin\(/g, 'Math.sin(');
        expresion = expresion.replace(/cos\(/g, 'Math.cos(');
        expresion = expresion.replace(/tan\(/g, 'Math.tan(');
        expresion = expresion.replace(/asin\(/g, 'Math.asin(');
        expresion = expresion.replace(/acos\(/g, 'Math.acos(');
        expresion = expresion.replace(/atan\(/g, 'Math.atan(');
        
        // Otras funciones
        expresion = expresion.replace(/log\(/g, 'Math.log10(');
        expresion = expresion.replace(/ln\(/g, 'Math.log(');
        expresion = expresion.replace(/sqrt\(/g, 'Math.sqrt(');
        expresion = expresion.replace(/abs\(/g, 'Math.abs(');
        
        // Factorial
        expresion = expresion.replace(/(\d+)!/g, (match, num) => {
            return this.factorial(parseInt(num));
        });
        
        // Convertir ángulos si es necesario
        if (this.modoAngulo === 'deg') {
            expresion = expresion.replace(/Math\.(sin|cos|tan)\(/g, (match, func) => {
                return `Math.${func}(this.gradosARadianes(`;
            });
        }
        
        return expresion;
    }

    // Evaluar expresión de forma segura
    evaluarExpresion(expresion) {
        // Crear función segura para evaluar
        const func = new Function('Math', 'return ' + expresion);
        return func(Math);
    }

    // Factorial
    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        let resultado = 1;
        for (let i = 2; i <= n; i++) {
            resultado *= i;
        }
        return resultado;
    }

    // Convertir grados a radianes
    gradosARadianes(grados) {
        return grados * (Math.PI / 180);
    }

    // Formatear resultado
    formatearResultado(numero) {
        if (Number.isInteger(numero)) {
            return numero.toString();
        }
        
        // Redondear a 10 decimales para evitar problemas de precisión
        const redondeado = Math.round(numero * 10000000000) / 10000000000;
        
        // Usar notación científica para números muy grandes o pequeños
        if (Math.abs(redondeado) > 1e10 || (Math.abs(redondeado) < 1e-6 && redondeado !== 0)) {
            return redondeado.toExponential(6);
        }
        
        return redondeado.toString();
    }

    // Limpiar
    limpiar() {
        this.expresionActual = '';
        this.resultado = '0';
        this.actualizarPantalla();
    }

    // Borrar último carácter
    borrar() {
        this.expresionActual = this.expresionActual.slice(0, -1);
        if (!this.expresionActual) {
            this.resultado = '0';
        }
        this.actualizarPantalla();
    }

    // Funciones de memoria
    memoriaLimpiar() {
        this.memoria = 0;
    }

    memoriaRecuperar() {
        this.expresionActual += this.memoria;
        this.actualizarPantalla();
    }

    memoriaSumar() {
        try {
            const valor = parseFloat(this.resultado);
            if (!isNaN(valor)) {
                this.memoria += valor;
            }
        } catch (error) {
            console.error('Error en memoria:', error);
        }
    }

    memoriaRestar() {
        try {
            const valor = parseFloat(this.resultado);
            if (!isNaN(valor)) {
                this.memoria -= valor;
            }
        } catch (error) {
            console.error('Error en memoria:', error);
        }
    }

    // Cambiar modo de ángulo
    cambiarModo(modo) {
        this.modoAngulo = modo;
        document.querySelectorAll('.modo button').forEach(btn => {
            btn.classList.remove('activo');
        });
        event.target.classList.add('activo');
    }

    // Agregar al historial
    agregarAlHistorial(expresion, resultado) {
        const fecha = new Date().toLocaleTimeString();
        this.historialOperaciones.unshift({
            expresion,
            resultado: this.formatearResultado(resultado),
            fecha
        });
        
        if (this.historialOperaciones.length > 15) {
            this.historialOperaciones.pop();
        }
        
        this.actualizarHistorial();
    }

    // Actualizar historial
    actualizarHistorial() {
        if (this.historialOperaciones.length === 0) {
            this.historial.innerHTML = '<div style="text-align: center; color: #a0aec0;">Historial de cálculos</div>';
            return;
        }
        
        this.historial.innerHTML = this.historialOperaciones
            .map(item => `
                <div class="operacion">
                    <div><strong>${item.expresion}</strong></div>
                    <div style="color: #48bb78;">= ${item.resultado}</div>
                    <small style="float: right; color: #a0aec0;">${item.fecha}</small>
                </div>
            `).join('');
    }
}