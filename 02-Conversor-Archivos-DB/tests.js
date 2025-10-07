/**
 * Tests unitarios para el Conversor de Archivos
 * Pruebas completas de todas las conversiones
 */

const ConversorArchivos = require('./conversor');
const fs = require('fs');
const path = require('path');

class TestConversor {
    constructor() {
        this.conversor = new ConversorArchivos();
        this.testsPasados = 0;
        this.testsFallidos = 0;
        this.directorioTest = path.join(__dirname, 'test_files');
    }

    /**
     * Ejecuta todos los tests
     */
    async ejecutarTodos() {
        console.log('🧪 Iniciando tests del Conversor de Archivos\n');
        
        try {
            this.prepararEntorno();
            
            await this.testJSONaCSV();
            await this.testCSVaJSON();
            await this.testJSONaXML();
            await this.testXMLaJSON();
            await this.testValidaciones();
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
        
        // Crear archivos de prueba
        const datosJSON = [
            { nombre: 'Juan', edad: 30, ciudad: 'Madrid' },
            { nombre: 'María', edad: 25, ciudad: 'Barcelona' }
        ];
        
        const datosCSV = 'nombre,edad,ciudad\nJuan,30,Madrid\nMaría,25,Barcelona';
        
        const datosXML = `<?xml version="1.0" encoding="UTF-8"?>
<root>
  <items>
    <item>
      <nombre>Juan</nombre>
      <edad>30</edad>
      <ciudad>Madrid</ciudad>
    </item>
    <item>
      <nombre>María</nombre>
      <edad>25</edad>
      <ciudad>Barcelona</ciudad>
    </item>
  </items>
</root>`;

        fs.writeFileSync(path.join(this.directorioTest, 'test.json'), JSON.stringify(datosJSON));
        fs.writeFileSync(path.join(this.directorioTest, 'test.csv'), datosCSV);
        fs.writeFileSync(path.join(this.directorioTest, 'test.xml'), datosXML);
    }

    /**
     * Test: JSON a CSV
     */
    async testJSONaCSV() {
        console.log('📊 Test: JSON a CSV');
        
        try {
            const datos = [
                { nombre: 'Test1', valor: 100 },
                { nombre: 'Test2', valor: 200 }
            ];
            
            const resultado = this.conversor.jsonACSV(datos, 'test_output.csv');
            
            this.assert(resultado.exito, 'Conversión debe ser exitosa');
            this.assert(fs.existsSync(resultado.archivo), 'Archivo CSV debe existir');
            this.assert(resultado.estadisticas.registros === 2, 'Debe procesar 2 registros');
            
            console.log('✅ JSON a CSV: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ JSON a CSV: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: CSV a JSON
     */
    async testCSVaJSON() {
        console.log('📋 Test: CSV a JSON');
        
        try {
            const archivoCSV = path.join(this.directorioTest, 'test.csv');
            const resultado = await this.conversor.csvAJSON(archivoCSV, 'test_csv_output.json');
            
            this.assert(resultado.exito, 'Conversión debe ser exitosa');
            this.assert(Array.isArray(resultado.datos), 'Debe retornar array');
            this.assert(resultado.datos.length === 2, 'Debe procesar 2 registros');
            this.assert(resultado.datos[0].nombre === 'Juan', 'Debe preservar datos');
            
            console.log('✅ CSV a JSON: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ CSV a JSON: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: JSON a XML
     */
    async testJSONaXML() {
        console.log('🏷️ Test: JSON a XML');
        
        try {
            const datos = { usuario: { nombre: 'Test', activo: true } };
            const resultado = this.conversor.jsonAXML(datos, 'test_output.xml');
            
            this.assert(resultado.exito, 'Conversión debe ser exitosa');
            this.assert(fs.existsSync(resultado.archivo), 'Archivo XML debe existir');
            
            const contenidoXML = fs.readFileSync(resultado.archivo, 'utf8');
            this.assert(contenidoXML.includes('<?xml'), 'Debe incluir declaración XML');
            
            console.log('✅ JSON a XML: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ JSON a XML: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: XML a JSON
     */
    async testXMLaJSON() {
        console.log('📄 Test: XML a JSON');
        
        try {
            const archivoXML = path.join(this.directorioTest, 'test.xml');
            const resultado = await this.conversor.xmlAJSON(archivoXML, 'test_xml_output.json');
            
            this.assert(resultado.exito, 'Conversión debe ser exitosa');
            this.assert(typeof resultado.datos === 'object', 'Debe retornar objeto');
            this.assert(resultado.datos.root, 'Debe preservar estructura XML');
            
            console.log('✅ XML a JSON: PASADO\n');
            this.testsPasados++;
        } catch (error) {
            console.log('❌ XML a JSON: FALLIDO -', error.message, '\n');
            this.testsFallidos++;
        }
    }

    /**
     * Test: Validaciones
     */
    async testValidaciones() {
        console.log('🛡️ Test: Validaciones');
        
        try {
            // Test formato válido
            const validacion1 = this.conversor.validarFormato('archivo.json');
            this.assert(validacion1.valido, 'JSON debe ser formato válido');
            
            // Test formato inválido
            const validacion2 = this.conversor.validarFormato('archivo.txt');
            this.assert(!validacion2.valido, 'TXT debe ser formato inválido');
            
            // Test datos vacíos
            const resultado = this.conversor.jsonACSV(null);
            this.assert(!resultado.exito, 'Debe fallar con datos nulos');
            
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
            // Test archivo inexistente
            const resultado1 = await this.conversor.csvAJSON('archivo_inexistente.csv');
            this.assert(!resultado1.exito, 'Debe fallar con archivo inexistente');
            
            // Test JSON inválido
            const archivoInvalido = path.join(this.directorioTest, 'invalido.json');
            fs.writeFileSync(archivoInvalido, '{ json inválido }');
            
            const resultado2 = this.conversor.leerJSON(archivoInvalido);
            this.assert(!resultado2.exito, 'Debe fallar con JSON inválido');
            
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
        
        // Limpiar archivos de salida
        this.conversor.limpiarTemporales();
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
    const tester = new TestConversor();
    tester.ejecutarTodos();
}

module.exports = TestConversor;