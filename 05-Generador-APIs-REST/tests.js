/**
 * Tests unitarios para el Generador de APIs REST
 * Pruebas de creación, validación y operaciones CRUD
 */

const GeneradorAPI = require('./generador');
const fs = require('fs');
const path = require('path');

class TestGeneradorAPI {
    constructor() {
        this.generador = new GeneradorAPI();
        this.testsPasados = 0;
        this.testsFallidos = 0;
    }

    /**
     * Ejecuta todos los tests
     */
    async ejecutarTodos() {
        console.log('🧪 Iniciando tests del Generador de APIs REST\n');
        
        try {
            await this.testCreacionAPI();
            await this.testValidacionEsquemas();
            await this.testOperacionesCRUD();
            await this.testPaginacionFiltros();
            await this.testDocumentacionSwagger();
            await this.testManejoErrores();
            
            this.mostrarResultados();
        } catch (error) {
            console.error('❌ Error en tests:', error.message);
        } finally {
            this.limpiarEntorno();
        }
    }

    /**
     * Test: Creación de API
     */
    async testCreacionAPI() {
        console.log('🔧 Test: Creación de API');
        
        try {
            const configuracion = {
                descripcion: 'API de prueba para usuarios',
                version: '1.0.0',
                campos: {
                    nombre: { tipo: 'string', requerido: true, descripcion: 'Nombre del usuario' },
                    email: { tipo: 'email', requerido: true, descripcion: 'Email del usuario' },
                    edad: { tipo: 'number', requerido: false, descripcion: 'Edad del usuario' },
                    activo: { tipo: 'boolean', requerido: false, defecto: true }
                },
                paginacion: true,
                filtros: true,
                ordenamiento: true
            };
            
            const resultado = this.generador.crearAPI('usuarios_test', configuracion);
            
            this.assert(resultado.exito, 'Creación de API debe ser exitosa');
            this.assert(resultado.api === 'usuarios_test', 'Nombre de API debe coincidir');
            this.assert(resultado.rutas, 'Debe generar rutas');
            this.assert(Object.keys(resultado.rutas).length === 6, 'Debe generar 6 rutas CRUD');
            
            // Verificar que la API se guardó
            const apis = this.generador.listarAPIs();
            this.assert(apis.exito, 'Listar APIs debe funcionar');
            this.assert(apis.apis.length === 1, 'Debe haber 1 API creada');
            
            console.log('✅ Creación de API: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Creación de API: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Validación de esquemas
     */
    async testValidacionEsquemas() {
        console.log('🛡️ Test: Validación de esquemas');
        
        try {
            // Datos válidos
            const datosValidos = {
                nombre: 'Juan Pérez',
                email: 'juan@email.com',
                edad: 30,
                activo: true
            };
            
            const resultadoCrear = this.generador.ejecutarOperacion('usuarios_test', 'crear', {
                datos: datosValidos
            });
            
            this.assert(resultadoCrear.exito, 'Datos válidos deben ser aceptados');
            this.assert(resultadoCrear.datos.id, 'Debe generar ID automáticamente');
            this.assert(resultadoCrear.datos.fechaCreacion, 'Debe agregar fecha de creación');
            
            // Datos inválidos - email incorrecto
            const datosInvalidos = {
                nombre: 'Test',
                email: 'email_invalido',
                edad: 30
            };
            
            const resultadoInvalido = this.generador.ejecutarOperacion('usuarios_test', 'crear', {
                datos: datosInvalidos
            });
            
            this.assert(!resultadoInvalido.exito, 'Datos inválidos deben ser rechazados');
            this.assert(resultadoInvalido.codigo === 'VALIDATION_ERROR', 'Debe retornar error de validación');
            
            // Datos incompletos - falta campo requerido
            const datosIncompletos = {
                edad: 25
            };
            
            const resultadoIncompleto = this.generador.ejecutarOperacion('usuarios_test', 'crear', {
                datos: datosIncompletos
            });
            
            this.assert(!resultadoIncompleto.exito, 'Datos incompletos deben ser rechazados');
            
            console.log('✅ Validación de esquemas: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Validación de esquemas: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Operaciones CRUD
     */
    async testOperacionesCRUD() {
        console.log('📝 Test: Operaciones CRUD');
        
        try {
            // Crear varios registros
            const usuarios = [
                { nombre: 'Ana García', email: 'ana@email.com', edad: 25 },
                { nombre: 'Carlos López', email: 'carlos@email.com', edad: 35 },
                { nombre: 'María Rodríguez', email: 'maria@email.com', edad: 28 }
            ];
            
            const idsCreados = [];
            usuarios.forEach(usuario => {
                const resultado = this.generador.ejecutarOperacion('usuarios_test', 'crear', {
                    datos: usuario
                });
                this.assert(resultado.exito, 'Crear usuario debe ser exitoso');
                idsCreados.push(resultado.datos.id);
            });
            
            // Listar todos
            const listar = this.generador.ejecutarOperacion('usuarios_test', 'listar', {});
            this.assert(listar.exito, 'Listar debe ser exitoso');
            this.assert(listar.datos.length >= 3, 'Debe haber al menos 3 usuarios');
            
            // Obtener por ID
            const obtener = this.generador.ejecutarOperacion('usuarios_test', 'obtener', {
                id: idsCreados[0]
            });
            this.assert(obtener.exito, 'Obtener por ID debe ser exitoso');
            this.assert(obtener.datos.id === idsCreados[0], 'Debe retornar el usuario correcto');
            
            // Actualizar completo
            const actualizar = this.generador.ejecutarOperacion('usuarios_test', 'actualizar', {
                id: idsCreados[0],
                datos: { nombre: 'Ana García Actualizada', email: 'ana_nueva@email.com', edad: 26, activo: false }
            });
            this.assert(actualizar.exito, 'Actualizar debe ser exitoso');
            this.assert(actualizar.datos.nombre === 'Ana García Actualizada', 'Debe actualizar el nombre');
            this.assert(actualizar.datos.fechaActualizacion, 'Debe agregar fecha de actualización');
            
            // Actualizar parcial
            const actualizarParcial = this.generador.ejecutarOperacion('usuarios_test', 'actualizarParcial', {
                id: idsCreados[1],
                datos: { edad: 36 }
            });
            this.assert(actualizarParcial.exito, 'Actualizar parcial debe ser exitoso');
            this.assert(actualizarParcial.datos.edad === 36, 'Debe actualizar solo la edad');
            this.assert(actualizarParcial.datos.nombre === 'Carlos López', 'Debe mantener otros campos');
            
            // Eliminar
            const eliminar = this.generador.ejecutarOperacion('usuarios_test', 'eliminar', {
                id: idsCreados[2]
            });
            this.assert(eliminar.exito, 'Eliminar debe ser exitoso');
            
            // Verificar eliminación
            const obtenerEliminado = this.generador.ejecutarOperacion('usuarios_test', 'obtener', {
                id: idsCreados[2]
            });
            this.assert(!obtenerEliminado.exito, 'Usuario eliminado no debe existir');
            
            console.log('✅ Operaciones CRUD: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Operaciones CRUD: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Paginación y filtros
     */
    async testPaginacionFiltros() {
        console.log('📄 Test: Paginación y filtros');
        
        try {
            // Crear más usuarios para probar paginación
            for (let i = 1; i <= 15; i++) {
                this.generador.ejecutarOperacion('usuarios_test', 'crear', {
                    datos: {
                        nombre: `Usuario ${i}`,
                        email: `usuario${i}@email.com`,
                        edad: 20 + (i % 30)
                    }
                });
            }
            
            // Test paginación
            const pagina1 = this.generador.ejecutarOperacion('usuarios_test', 'listar', {
                page: 1,
                limit: 5
            });
            this.assert(pagina1.exito, 'Paginación debe funcionar');
            this.assert(pagina1.datos.length === 5, 'Debe retornar 5 registros por página');
            this.assert(pagina1.pagina === 1, 'Debe indicar página actual');
            this.assert(pagina1.totalPaginas > 1, 'Debe calcular total de páginas');
            
            const pagina2 = this.generador.ejecutarOperacion('usuarios_test', 'listar', {
                page: 2,
                limit: 5
            });
            this.assert(pagina2.datos.length === 5, 'Segunda página debe tener registros');
            this.assert(pagina2.pagina === 2, 'Debe indicar página 2');
            
            // Test filtros
            const filtrado = this.generador.ejecutarOperacion('usuarios_test', 'listar', {
                filtros: { nombre: 'Usuario 1' }
            });
            this.assert(filtrado.exito, 'Filtrado debe funcionar');
            this.assert(filtrado.datos.length > 0, 'Debe encontrar usuarios filtrados');
            
            // Test ordenamiento
            const ordenado = this.generador.ejecutarOperacion('usuarios_test', 'listar', {
                sort: 'edad',
                order: 'desc'
            });
            this.assert(ordenado.exito, 'Ordenamiento debe funcionar');
            this.assert(ordenado.datos.length > 1, 'Debe tener múltiples registros para ordenar');
            
            console.log('✅ Paginación y filtros: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Paginación y filtros: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Documentación Swagger
     */
    async testDocumentacionSwagger() {
        console.log('📚 Test: Documentación Swagger');
        
        try {
            const documentacion = this.generador.obtenerDocumentacion('usuarios_test');
            
            this.assert(documentacion.exito, 'Obtener documentación debe ser exitoso');
            this.assert(documentacion.documentacion.openapi, 'Debe tener especificación OpenAPI');
            this.assert(documentacion.documentacion.info, 'Debe tener información de la API');
            this.assert(documentacion.documentacion.paths, 'Debe tener definición de paths');
            this.assert(documentacion.documentacion.components, 'Debe tener componentes/esquemas');
            
            // Verificar paths específicos
            const paths = documentacion.documentacion.paths;
            this.assert(paths['/usuarios_test'], 'Debe tener path base');
            this.assert(paths['/usuarios_test/{id}'], 'Debe tener path con ID');
            
            // Verificar métodos HTTP
            this.assert(paths['/usuarios_test'].get, 'Debe tener método GET');
            this.assert(paths['/usuarios_test'].post, 'Debe tener método POST');
            this.assert(paths['/usuarios_test/{id}'].put, 'Debe tener método PUT');
            this.assert(paths['/usuarios_test/{id}'].delete, 'Debe tener método DELETE');
            
            console.log('✅ Documentación Swagger: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Documentación Swagger: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Manejo de errores
     */
    async testManejoErrores() {
        console.log('⚠️ Test: Manejo de errores');
        
        try {
            // API inexistente
            const apiInexistente = this.generador.ejecutarOperacion('api_inexistente', 'listar', {});
            this.assert(!apiInexistente.exito, 'API inexistente debe fallar');
            
            // Operación inexistente
            const operacionInexistente = this.generador.ejecutarOperacion('usuarios_test', 'operacion_inexistente', {});
            this.assert(!operacionInexistente.exito, 'Operación inexistente debe fallar');
            
            // ID inexistente
            const idInexistente = this.generador.ejecutarOperacion('usuarios_test', 'obtener', {
                id: 'id_inexistente'
            });
            this.assert(!idInexistente.exito, 'ID inexistente debe fallar');
            this.assert(idInexistente.codigo === 'NOT_FOUND', 'Debe retornar código NOT_FOUND');
            
            // Crear API duplicada
            const apiDuplicada = this.generador.crearAPI('usuarios_test', {
                campos: { nombre: { tipo: 'string' } }
            });
            this.assert(!apiDuplicada.exito, 'API duplicada debe fallar');
            
            // Configuración inválida
            const configInvalida = this.generador.crearAPI('api_invalida', null);
            this.assert(!configInvalida.exito, 'Configuración inválida debe fallar');
            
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
        try {
            // Eliminar API de test
            this.generador.eliminarAPI('usuarios_test');
            this.generador.eliminarAPI('api_invalida');
            
            // Limpiar archivos generados
            const directorioAPIs = this.generador.directorioAPIs;
            if (fs.existsSync(directorioAPIs)) {
                const archivos = fs.readdirSync(directorioAPIs);
                archivos.forEach(archivo => {
                    if (archivo.includes('test') || archivo.includes('invalida')) {
                        fs.unlinkSync(path.join(directorioAPIs, archivo));
                    }
                });
            }
        } catch (error) {
            console.log('Advertencia: Error al limpiar entorno:', error.message);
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
    const tester = new TestGeneradorAPI();
    tester.ejecutarTodos();
}

module.exports = TestGeneradorAPI;