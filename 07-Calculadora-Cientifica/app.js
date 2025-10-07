// Inicializar calculadora
const calc = new CalculadoraCientifica();

// Funciones globales
function agregar(valor) { calc.agregar(valor); }
function agregarConstante(constante) { calc.agregarConstante(constante); }
function calcular() { calc.calcular(); }
function limpiar() { calc.limpiar(); }
function borrar() { calc.borrar(); }
function cambiarSigno() { calc.cambiarSigno(); }
function cambiarModo(modo) { calc.cambiarModo(modo); }
function memoriaLimpiar() { calc.memoriaLimpiar(); }
function memoriaRecuperar() { calc.memoriaRecuperar(); }
function memoriaSumar() { calc.memoriaSumar(); }
function memoriaRestar() { calc.memoriaRestar(); }

// Soporte para teclado
document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    if (key >= '0' && key <= '9' || key === '.') {
        agregar(key);
    } else if (['+', '-', '*', '/', '(', ')'].includes(key)) {
        agregar(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calcular();
    } else if (key === 'Escape') {
        limpiar();
    } else if (key === 'Backspace') {
        borrar();
    }
});