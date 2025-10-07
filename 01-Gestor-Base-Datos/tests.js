/**
 * Tests unitarios para el Gestor JSON
 * Pruebas completas de todas las funcionalidades
 */

const GestorJSON = require('./gestorJSON');
const fs = require('fs');
const path = require('path');

class TestGestorJSON {
    constructor() {
        this.archivoTest = 'test_datos.json';
        this.gestor = null;
        this.testsPasados = 0;
        this.testsFallidos = 0;
    }

    /**
     * Ejecuta todos los tests
     */
    async ejecutarTodos() {
        console.log('🧪 Iniciando tests del Gestor JSON\n');
        
        try {
            this.limpiarArchivosTest();
            this.gestor = new GestorJSON(this.archivoTest);
            
            await this.testCrearRegistro();
            await this.testObtenerRegistros();
            await this.testActualizarRegistro();
            await this.testEliminarRegistro();
            await this.testBuscarRegistros();
            await this.testValidaciones();
            await this.testManejoErrores();
            await this.testEstadisticas();
            
            this.mostrarResultados();
        } catch (error) {
            console.error('❌ Error en tests:', error.message);
        } finally {
            this.limpiarArchivosTest();
        }
    }

    /**
     * Test: Crear registros
     */
    async testCrearRegistro() {
        console.log('📝 Test: Crear registros');
        
        try {
            const usuario = this.gestor.crear('usuarios', {
                nombre: 'Test User',
                email: 'test@email.com'
            });
            
            this.assert(usuario.id, 'Debe generar ID automáticamente');
            this.assert(usuario.nombre === 'Test User', 'Debe preservar datos');
            this.assert(usuario.fechaCreacion, 'Debe agregar fecha de creación');
            
            console.log('✅ Crear registro: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Crear registro: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Obtener registros
     */
    async testObtenerRegistros() {
        console.log('📖 Test: Obtener registros');
        
        try {
            // Crear datos de prueba
            const usuario1 = this.gestor.crear('usuarios', { nombre: 'Usuario 1' });
            const usuario2 = this.gestor.crear('usuarios', { nombre: 'Usuario 2' });
            
            // Obtener todos
            const todos = this.gestor.obtener('usuarios');
            this.assert(Array.isArray(todos), 'Debe retornar array');
            this.assert(todos.length >= 2, 'Debe contener registros creados');
            
            // Obtener específico
            const especifico = this.gestor.obtener('usuarios', usuario1.id);
            this.assert(especifico.id === usuario1.id, 'Debe obtener registro específico');
            
            console.log('✅ Obtener registros: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Obtener registros: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Actualizar registros
     */
    async testActualizarRegistro() {
        console.log('✏️ Test: Actualizar registros');
        
        try {
            const usuario = this.gestor.crear('usuarios', { nombre: 'Original' });
            
            const actualizado = this.gestor.actualizar('usuarios', usuario.id, {
                nombre: 'Actualizado',
                edad: 30
            });
            
            this.assert(actualizado.nombre === 'Actualizado', 'Debe actualizar datos');
            this.assert(actualizado.edad === 30, 'Debe agregar nuevos campos');
            this.assert(actualizado.id === usuario.id, 'Debe preservar ID');
            this.assert(actualizado.fechaActualizacion, 'Debe agregar fecha actualización');
            
            console.log('✅ Actualizar registro: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Actualizar registro: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Eliminar registros
     */
    async testEliminarRegistro() {
        console.log('🗑️ Test: Eliminar registros');
        
        try {
            const usuario = this.gestor.crear('usuarios', { nombre: 'Para eliminar' });
            
            const eliminado = this.gestor.eliminar('usuarios', usuario.id);
            this.assert(eliminado === true, 'Debe retornar true al eliminar');
            
            const verificar = this.gestor.obtener('usuarios', usuario.id);
            this.assert(verificar === null, 'Registro debe estar eliminado');
            
            console.log('✅ Eliminar registro: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Eliminar registro: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Buscar registros
     */
    async testBuscarRegistros() {
        console.log('🔍 Test: Buscar registros');
        
        try {
            this.gestor.crear('productos', { nombre: 'Laptop Dell', categoria: 'Electrónicos' });
            this.gestor.crear('productos', { nombre: 'Mouse Dell', categoria: 'Electrónicos' });
            this.gestor.crear('productos', { nombre: 'Silla Oficina', categoria: 'Muebles' });
            
            const busquedaNombre = this.gestor.buscar('productos', 'nombre', 'Dell');
            this.assert(busquedaNombre.length === 2, 'Debe encontrar 2 productos Dell');
            
            const busquedaCategoria = this.gestor.buscar('productos', 'categoria', 'Electrónicos');
            this.assert(busquedaCategoria.length === 2, 'Debe encontrar 2 electrónicos');
            
            console.log('✅ Buscar registros: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Buscar registros: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Validaciones
     */
    async testValidaciones() {
        console.log('🛡️ Test: Validaciones');
        
        try {
            let errorCapturado = false;
            
            // Test tabla inválida
            try {
                this.gestor.crear('', { nombre: 'test' });
            } catch (error) {
                errorCapturado = true;
            }
            this.assert(errorCapturado, 'Debe validar nombre de tabla');
            
            // Test registro inválido
            errorCapturado = false;
            try {
                this.gestor.crear('test', null);
            } catch (error) {
                errorCapturado = true;
            }
            this.assert(errorCapturado, 'Debe validar datos de registro');
            
            console.log('✅ Validaciones: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Validaciones: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Manejo de errores
     */
    async testManejoErrores() {
        console.log('⚠️ Test: Manejo de errores');
        
        try {
            // Test tabla inexistente
            const resultado = this.gestor.obtener('tabla_inexistente');
            this.assert(resultado === null, 'Debe retornar null para tabla inexistente');
            
            // Test ID inexistente
            const registro = this.gestor.obtener('usuarios', 'id_inexistente');
            this.assert(registro === null, 'Debe retornar null para ID inexistente');
            
            console.log('✅ Manejo de errores: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Manejo de errores: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Estadísticas
     */
    async testEstadisticas() {
        console.log('📊 Test: Estadísticas');
        
        try {
            const stats = this.gestor.obtenerEstadisticas();
            
            this.assert(typeof stats === 'object', 'Debe retornar objeto');
            this.assert(typeof stats.totalTablas === 'number', 'Debe incluir total de tablas');
            this.assert(typeof stats.totalRegistros === 'number', 'Debe incluir total de registros');
            this.assert(typeof stats.tablas === 'object', 'Debe incluir detalle de tablas');
            
            console.log('✅ Estadísticas: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Estadísticas: FALLIDO -', error.message, '\n');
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
     * Limpia archivos de test
     */
    limpiarArchivosTest() {
        const archivos = [
            this.archivoTest,
            'test_gestor.log'
        ];
        
        archivos.forEach(archivo => {
            const ruta = path.join(__dirname, archivo);
            if (fs.existsSync(ruta)) {
                fs.unlinkSync(ruta);
            }
        });
        
        // Limpiar directorio de backups de test
        const backupDir = path.join(__dirname, 'backups');
        if (fs.existsSync(backupDir)) {
            const archivosBackup = fs.readdirSync(backupDir);
            archivosBackup.forEach(archivo => {
                if (archivo.includes('test_')) {
                    fs.unlinkSync(path.join(backupDir, archivo));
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
    const tester = new TestGestorJSON();
    tester.ejecutarTodos();
}

module.exports = TestGestorJSON;