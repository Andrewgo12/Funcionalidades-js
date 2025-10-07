/**
 * Tests unitarios para el Servidor Express
 * Pruebas completas de endpoints y funcionalidades
 */

const http = require('http');
const ServidorExpress = require('./servidor');

class TestServidor {
    constructor() {
        this.servidor = null;
        this.puerto = 3003; // Puerto diferente para tests
        this.baseURL = `http://localhost:${this.puerto}`;
        this.testsPasados = 0;
        this.testsFallidos = 0;
    }

    /**
     * Ejecuta todos los tests
     */
    async ejecutarTodos() {
        console.log('🧪 Iniciando tests del Servidor Express\n');
        
        try {
            await this.iniciarServidor();
            
            await this.testEndpointSalud();
            await this.testEndpointSistema();
            await this.testEndpointPing();
            await this.testAPIRest();
            await this.testManejoErrores();
            await this.testRateLimiting();
            
            this.mostrarResultados();
        } catch (error) {
            console.error('❌ Error en tests:', error.message);
        } finally {
            await this.cerrarServidor();
        }
    }

    /**
     * Inicia servidor para tests
     */
    async iniciarServidor() {
        return new Promise((resolve, reject) => {
            try {
                // Configurar servidor para tests
                process.env.PORT = this.puerto;
                process.env.NODE_ENV = 'test';
                
                this.servidor = new ServidorExpress();
                this.servidor.iniciar();
                
                // Esperar a que el servidor esté listo
                setTimeout(() => {
                    console.log(`✅ Servidor de test iniciado en puerto ${this.puerto}\n`);
                    resolve();
                }, 1000);
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Test: Endpoint /salud
     */
    async testEndpointSalud() {
        console.log('💚 Test: Endpoint /salud');
        
        try {
            const respuesta = await this.hacerPeticion('GET', '/salud');
            
            this.assert(respuesta.statusCode === 200, 'Status code debe ser 200');
            this.assert(respuesta.data.estado === 'activo', 'Estado debe ser activo');
            this.assert(typeof respuesta.data.uptime === 'number', 'Uptime debe ser número');
            this.assert(respuesta.data.version, 'Debe incluir versión de Node');
            this.assert(respuesta.data.memoria, 'Debe incluir información de memoria');
            
            console.log('✅ Endpoint /salud: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Endpoint /salud: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Endpoint /sistema
     */
    async testEndpointSistema() {
        console.log('💻 Test: Endpoint /sistema');
        
        try {
            const respuesta = await this.hacerPeticion('GET', '/sistema');
            
            this.assert(respuesta.statusCode === 200, 'Status code debe ser 200');
            this.assert(respuesta.data.plataforma, 'Debe incluir plataforma');
            this.assert(respuesta.data.arquitectura, 'Debe incluir arquitectura');
            this.assert(typeof respuesta.data.pid === 'number', 'PID debe ser número');
            this.assert(respuesta.data.memoria, 'Debe incluir memoria');
            
            console.log('✅ Endpoint /sistema: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Endpoint /sistema: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Endpoint /ping
     */
    async testEndpointPing() {
        console.log('🏓 Test: Endpoint /ping');
        
        try {
            const respuesta = await this.hacerPeticion('GET', '/ping');
            
            this.assert(respuesta.statusCode === 200, 'Status code debe ser 200');
            this.assert(respuesta.data.mensaje === 'pong', 'Mensaje debe ser pong');
            this.assert(respuesta.data.timestamp, 'Debe incluir timestamp');
            this.assert(typeof respuesta.data.latencia === 'number', 'Latencia debe ser número');
            
            console.log('✅ Endpoint /ping: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Endpoint /ping: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: API REST
     */
    async testAPIRest() {
        console.log('🔗 Test: API REST');
        
        try {
            // Test GET /api/datos
            const getDatos = await this.hacerPeticion('GET', '/api/datos');
            this.assert(getDatos.statusCode === 200, 'GET datos debe retornar 200');
            this.assert(getDatos.data.exito === true, 'Respuesta debe ser exitosa');
            this.assert(Array.isArray(getDatos.data.datos), 'Datos debe ser array');
            
            // Test POST /api/datos
            const nuevoDato = { nombre: 'Test Usuario', valor: 999 };
            const postDatos = await this.hacerPeticion('POST', '/api/datos', nuevoDato);
            this.assert(postDatos.statusCode === 201, 'POST datos debe retornar 201');
            this.assert(postDatos.data.exito === true, 'Creación debe ser exitosa');
            this.assert(postDatos.data.dato.id, 'Debe generar ID');
            
            const idCreado = postDatos.data.dato.id;
            
            // Test PUT /api/datos/:id
            const datoActualizado = { nombre: 'Test Actualizado', valor: 1000 };
            const putDatos = await this.hacerPeticion('PUT', `/api/datos/${idCreado}`, datoActualizado);
            this.assert(putDatos.statusCode === 200, 'PUT datos debe retornar 200');
            this.assert(putDatos.data.exito === true, 'Actualización debe ser exitosa');
            
            // Test DELETE /api/datos/:id
            const deleteDatos = await this.hacerPeticion('DELETE', `/api/datos/${idCreado}`);
            this.assert(deleteDatos.statusCode === 200, 'DELETE datos debe retornar 200');
            this.assert(deleteDatos.data.exito === true, 'Eliminación debe ser exitosa');
            
            console.log('✅ API REST: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ API REST: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Manejo de errores
     */
    async testManejoErrores() {
        console.log('⚠️ Test: Manejo de errores');
        
        try {
            // Test 404 - Ruta no encontrada
            const error404 = await this.hacerPeticion('GET', '/ruta-inexistente');
            this.assert(error404.statusCode === 404, 'Ruta inexistente debe retornar 404');
            this.assert(error404.data.error, 'Debe incluir mensaje de error');
            
            // Test 400 - Datos inválidos
            const error400 = await this.hacerPeticion('POST', '/api/datos', {});
            this.assert(error400.statusCode === 400, 'Datos inválidos debe retornar 400');
            this.assert(error400.data.error, 'Debe incluir mensaje de error');
            
            // Test JSON inválido
            const errorJSON = await this.hacerPeticionRaw('POST', '/api/datos', '{ json inválido }');
            this.assert(errorJSON.statusCode === 400, 'JSON inválido debe retornar 400');
            
            console.log('✅ Manejo de errores: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Manejo de errores: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Rate Limiting (básico)
     */
    async testRateLimiting() {
        console.log('🚦 Test: Rate Limiting');
        
        try {
            // Hacer múltiples peticiones rápidas
            const peticiones = [];
            for (let i = 0; i < 5; i++) {
                peticiones.push(this.hacerPeticion('GET', '/ping'));
            }
            
            const resultados = await Promise.all(peticiones);
            
            // Verificar que al menos algunas peticiones fueron exitosas
            const exitosas = resultados.filter(r => r.statusCode === 200);
            this.assert(exitosas.length > 0, 'Algunas peticiones deben ser exitosas');
            
            console.log('✅ Rate Limiting: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ Rate Limiting: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Hace petición HTTP
     */
    async hacerPeticion(metodo, ruta, datos = null) {
        return new Promise((resolve, reject) => {
            const opciones = {
                hostname: 'localhost',
                port: this.puerto,
                path: ruta,
                method: metodo,
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            const req = http.request(opciones, (res) => {
                let body = '';
                res.on('data', (chunk) => body += chunk);
                res.on('end', () => {
                    try {
                        const data = JSON.parse(body);
                        resolve({ statusCode: res.statusCode, data });
                    } catch (error) {
                        resolve({ statusCode: res.statusCode, data: body });
                    }
                });
            });

            req.on('error', reject);

            if (datos) {
                req.write(JSON.stringify(datos));
            }

            req.end();
        });
    }

    /**
     * Hace petición HTTP raw (para test de JSON inválido)
     */
    async hacerPeticionRaw(metodo, ruta, body) {
        return new Promise((resolve, reject) => {
            const opciones = {
                hostname: 'localhost',
                port: this.puerto,
                path: ruta,
                method: metodo,
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(body)
                }
            };

            const req = http.request(opciones, (res) => {
                let responseBody = '';
                res.on('data', (chunk) => responseBody += chunk);
                res.on('end', () => {
                    resolve({ statusCode: res.statusCode, data: responseBody });
                });
            });

            req.on('error', reject);
            req.write(body);
            req.end();
        });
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
     * Cierra servidor de test
     */
    async cerrarServidor() {
        return new Promise((resolve) => {
            if (this.servidor && this.servidor.servidor) {
                this.servidor.servidor.close(() => {
                    console.log('🛑 Servidor de test cerrado\n');
                    resolve();
                });
            } else {
                resolve();
            }
        });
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
    const tester = new TestServidor();
    tester.ejecutarTodos();
}

module.exports = TestServidor;