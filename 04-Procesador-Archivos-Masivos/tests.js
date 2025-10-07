/**
 * Tests unitarios para el Procesador de Archivos Masivos
 * Pruebas de streaming, workers y procesamiento
 */

const ProcesadorArchivos = require('./procesador');
const fs = require('fs');
const path = require('path');

class TestProcesador {
    constructor() {
        this.procesador = new ProcesadorArchivos();
        this.testsPasados = 0;
        this.testsFallidos = 0;
        this.directorioTest = path.join(__dirname, 'test_files');
    }

    /**
     * Ejecuta todos los tests
     */
    async ejecutarTodos() {
        console.log('🧪 Iniciando tests del Procesador de Archivos Masivos\n');
        
        try {
            this.prepararEntorno();
            
            await this.testProcesamientoLineas();
            await this.testFiltradoArchivo();
            await this.testTransformacionArchivo();
            await this.testDivisionArchivo();
            await this.testCombinacionArchivos();
            await this.testEstadisticasArchivo();
            await this.testManejoErrores();
            
            this.mostrarResultados();
        } catch (error) {
            console.error('❌ Error en tests:', error.message);
        } finally {
            this.limpiarEntorno();
        }
    }

    /**
     * Prepara entorno de test
     */
    prepararEntorno() {
        if (!fs.existsSync(this.directorioTest)) {
            fs.mkdirSync(this.directorioTest, { recursive: true });
        }
        
        // Crear archivo de prueba grande
        const lineasTest = [];
        for (let i = 1; i <= 1000; i++) {
            lineasTest.push(`Línea ${i}: Datos de prueba con número ${i}`);
            if (i % 100 === 0) {
                lineasTest.push(`ERROR: Error simulado en línea ${i}`);
            }
        }
        
        const archivoGrande = path.join(this.directorioTest, 'archivo_grande.txt');
        fs.writeFileSync(archivoGrande, lineasTest.join('\n'));
        
        // Crear archivos pequeños para combinar
        for (let i = 1; i <= 3; i++) {
            const archivo = path.join(this.directorioTest, `parte_${i}.txt`);
            const contenido = Array.from({length: 100}, (_, j) => `Archivo ${i}, línea ${j + 1}`).join('\n');
            fs.writeFileSync(archivo, contenido);
        }
    }

    /**
     * Test: Procesamiento línea por línea
     */
    async testProcesamientoLineas() {
        console.log('📄 Test: Procesamiento línea por línea');
        
        try {
            const archivoTest = path.join(this.directorioTest, 'archivo_grande.txt');
            let lineasProcesadas = 0;
            
            const procesador = (linea, numero) => {
                lineasProcesadas++;
                return `Procesada: ${linea}`;
            };
            
            const resultado = await this.procesador.procesarArchivoLineas(archivoTest, procesador, 'test_procesado.txt');
            
            this.assert(resultado.exito, 'Procesamiento debe ser exitoso');
            this.assert(resultado.estadisticas.lineasProcesadas > 0, 'Debe procesar líneas');
            this.assert(resultado.estadisticas.lineasError === 0, 'No debe haber errores');
            this.assert(lineasProcesadas > 1000, 'Debe procesar más de 1000 líneas');
            
            console.log('✅ Procesamiento línea por línea: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Procesamiento línea por línea: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Filtrado de archivo
     */
    async testFiltradoArchivo() {
        console.log('🔍 Test: Filtrado de archivo');
        
        try {
            const archivoTest = path.join(this.directorioTest, 'archivo_grande.txt');
            
            // Filtrar solo líneas que contengan "ERROR"
            const condicion = (linea) => linea.includes('ERROR');
            
            const resultado = await this.procesador.filtrarArchivo(archivoTest, condicion, 'test_filtrado.txt');
            
            this.assert(resultado.exito, 'Filtrado debe ser exitoso');
            this.assert(resultado.estadisticas.lineasProcesadas > 0, 'Debe procesar líneas');
            
            // Verificar que el archivo filtrado contiene solo líneas con ERROR
            const archivoFiltrado = path.join(this.procesador.directorioSalida, 'test_filtrado.txt');
            const contenidoFiltrado = fs.readFileSync(archivoFiltrado, 'utf8');
            const lineasFiltradas = contenidoFiltrado.split('\n').filter(l => l.trim());
            
            this.assert(lineasFiltradas.every(linea => linea.includes('ERROR')), 'Todas las líneas deben contener ERROR');
            
            console.log('✅ Filtrado de archivo: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Filtrado de archivo: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Transformación de archivo
     */
    async testTransformacionArchivo() {
        console.log('🔄 Test: Transformación de archivo');
        
        try {
            const archivoTest = path.join(this.directorioTest, 'archivo_grande.txt');
            
            // Transformar líneas a mayúsculas y agregar número
            const transformacion = (linea, numero) => `${numero}: ${linea.toUpperCase()}`;
            
            const resultado = await this.procesador.transformarArchivo(archivoTest, transformacion, 'test_transformado.txt');
            
            this.assert(resultado.exito, 'Transformación debe ser exitosa');
            this.assert(resultado.estadisticas.lineasProcesadas > 0, 'Debe procesar líneas');
            
            // Verificar transformación
            const archivoTransformado = path.join(this.procesador.directorioSalida, 'test_transformado.txt');
            const contenidoTransformado = fs.readFileSync(archivoTransformado, 'utf8');
            const primeraLinea = contenidoTransformado.split('\n')[0];
            
            this.assert(primeraLinea.includes('0:'), 'Primera línea debe incluir número');
            this.assert(primeraLinea === primeraLinea.toUpperCase(), 'Línea debe estar en mayúsculas');
            
            console.log('✅ Transformación de archivo: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Transformación de archivo: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: División de archivo
     */
    async testDivisionArchivo() {
        console.log('✂️ Test: División de archivo');
        
        try {
            const archivoTest = path.join(this.directorioTest, 'archivo_grande.txt');
            
            const resultado = await this.procesador.dividirArchivo(archivoTest, 200);
            
            this.assert(resultado.exito, 'División debe ser exitosa');
            this.assert(resultado.estadisticas.archivosCreados > 1, 'Debe crear múltiples archivos');
            this.assert(resultado.estadisticas.lineasPorArchivo === 200, 'Debe respetar líneas por archivo');
            
            // Verificar que los archivos fueron creados
            resultado.estadisticas.archivos.forEach(archivo => {
                this.assert(fs.existsSync(archivo), `Archivo ${archivo} debe existir`);
            });
            
            console.log('✅ División de archivo: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ División de archivo: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Combinación de archivos
     */
    async testCombinacionArchivos() {
        console.log('🔗 Test: Combinación de archivos');
        
        try {
            const archivos = [
                path.join(this.directorioTest, 'parte_1.txt'),
                path.join(this.directorioTest, 'parte_2.txt'),
                path.join(this.directorioTest, 'parte_3.txt')
            ];
            
            const resultado = await this.procesador.combinarArchivos(archivos, 'test_combinado.txt');
            
            this.assert(resultado.exito, 'Combinación debe ser exitosa');
            this.assert(resultado.estadisticas.archivosCombinados === 3, 'Debe combinar 3 archivos');
            this.assert(resultado.estadisticas.lineasTotales === 300, 'Debe tener 300 líneas totales');
            
            // Verificar archivo combinado
            const archivoCombinado = path.join(this.procesador.directorioSalida, 'test_combinado.txt');
            this.assert(fs.existsSync(archivoCombinado), 'Archivo combinado debe existir');
            
            const contenido = fs.readFileSync(archivoCombinado, 'utf8');
            const lineas = contenido.split('\n').filter(l => l.trim());
            this.assert(lineas.length === 300, 'Debe tener exactamente 300 líneas');
            
            console.log('✅ Combinación de archivos: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Combinación de archivos: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Estadísticas de archivo
     */
    async testEstadisticasArchivo() {
        console.log('📊 Test: Estadísticas de archivo');
        
        try {
            const archivoTest = path.join(this.directorioTest, 'archivo_grande.txt');
            
            const resultado = await this.procesador.obtenerEstadisticasArchivo(archivoTest);
            
            this.assert(resultado.exito, 'Obtención de estadísticas debe ser exitosa');
            this.assert(resultado.estadisticas.lineas > 1000, 'Debe contar más de 1000 líneas');
            this.assert(resultado.estadisticas.caracteres > 0, 'Debe contar caracteres');
            this.assert(resultado.estadisticas.palabras > 0, 'Debe contar palabras');
            this.assert(resultado.estadisticas.tamañoBytes > 0, 'Debe reportar tamaño');
            this.assert(resultado.estadisticas.tamañoMB > 0, 'Debe calcular MB');
            
            console.log('✅ Estadísticas de archivo: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Estadísticas de archivo: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Manejo de errores
     */
    async testManejoErrores() {
        console.log('⚠️ Test: Manejo de errores');
        
        try {
            // Test archivo inexistente
            const resultado1 = await this.procesador.procesarArchivoLineas('archivo_inexistente.txt', (l) => l);
            this.assert(!resultado1.exito, 'Debe fallar con archivo inexistente');
            
            // Test estadísticas de archivo inexistente
            const resultado2 = await this.procesador.obtenerEstadisticasArchivo('archivo_inexistente.txt');
            this.assert(!resultado2.exito, 'Debe fallar con archivo inexistente');
            
            // Test división con archivo inexistente
            const resultado3 = await this.procesador.dividirArchivo('archivo_inexistente.txt');
            this.assert(!resultado3.exito, 'Debe fallar con archivo inexistente');
            
            console.log('✅ Manejo de errores: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Manejo de errores: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Función de aserción
     */
    assert(condicion, mensaje) {
        if (!condicion) {
            throw new Error(mensaje);
        }
    }

    /**
     * Limpia entorno de test
     */
    limpiarEntorno() {
        if (fs.existsSync(this.directorioTest)) {
            const archivos = fs.readdirSync(this.directorioTest);
            archivos.forEach(archivo => {
                fs.unlinkSync(path.join(this.directorioTest, archivo));
            });
            fs.rmdirSync(this.directorioTest);
        }
        
        // Limpiar archivos de salida de test
        this.procesador.limpiarTemporales();
        
        const directorioSalida = this.procesador.directorioSalida;
        if (fs.existsSync(directorioSalida)) {
            const archivos = fs.readdirSync(directorioSalida);
            archivos.forEach(archivo => {
                if (archivo.startsWith('test_')) {
                    fs.unlinkSync(path.join(directorioSalida, archivo));
                }
            });
        }
    }

    /**
     * Muestra resultados finales
     */
    mostrarResultados() {
        const total = this.testsPasados + this.testsFallidos;
        const porcentaje = ((this.testsPasados / total) * 100).toFixed(1);
        
        console.log('📋 RESULTADOS DE TESTS');
        console.log('=====================');
        console.log(`✅ Tests pasados: ${this.testsPasados}`);
        console.log(`❌ Tests fallidos: ${this.testsFallidos}`);
        console.log(`📊 Porcentaje de éxito: ${porcentaje}%`);
        
        if (this.testsFallidos === 0) {
            console.log('🎉 ¡Todos los tests pasaron exitosamente!');
        } else {
            console.log('⚠️ Algunos tests fallaron. Revisar implementación.');
        }
    }
}

// Ejecutar tests si el archivo se ejecuta directamente
if (require.main === module) {
    const tester = new TestProcesador();
    tester.ejecutarTodos();
}

module.exports = TestProcesador;