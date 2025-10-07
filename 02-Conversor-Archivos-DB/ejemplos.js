/**
 * Ejemplos de uso del Conversor de Archivos
 * Demostraciones prácticas de todas las conversiones
 */

const ConversorArchivos = require('./conversor');
const fs = require('fs');
const path = require('path');

// Crear instancia del conversor
const conversor = new ConversorArchivos();

/**
 * Función principal que ejecuta todos los ejemplos
 */
async function ejecutarEjemplos() {
    console.log('🚀 Iniciando ejemplos del Conversor de Archivos\n');
    
    try {
        // Ejemplo 1: JSON a CSV
        console.log('📊 EJEMPLO 1: JSON → CSV');
        console.log('==========================');
        
        const datosUsuarios = [
            { id: 1, nombre: 'Juan Pérez', email: 'juan@email.com', edad: 30, activo: true },
            { id: 2, nombre: 'María García', email: 'maria@email.com', edad: 25, activo: true },
            { id: 3, nombre: 'Carlos López', email: 'carlos@email.com', edad: 35, activo: false }
        ];
        
        const resultadoCSV = conversor.jsonACSV(datosUsuarios, 'usuarios.csv');
        console.log('Resultado JSON → CSV:', resultadoCSV);
        
        // Ejemplo 2: CSV a JSON
        console.log('\n📋 EJEMPLO 2: CSV → JSON');
        console.log('==========================');
        
        // Crear archivo CSV de ejemplo
        const csvContent = 'producto,precio,categoria,stock\nLaptop HP,899.99,Electrónicos,15\nMouse Logitech,29.99,Electrónicos,50\nSilla Oficina,199.99,Muebles,8';
        const archivoCSV = path.join(conversor.directorioEntrada, 'productos.csv');
        fs.writeFileSync(archivoCSV, csvContent);
        
        const resultadoJSON = await conversor.csvAJSON(archivoCSV, 'productos.json');
        console.log('Resultado CSV → JSON:', resultadoJSON);
        
        // Ejemplo 3: JSON a XML
        console.log('\n🏷️ EJEMPLO 3: JSON → XML');
        console.log('==========================');
        
        const datosEmpresa = {
            empresa: {
                nombre: 'TechCorp',
                fundacion: 2020,
                empleados: [
                    { nombre: 'Ana Martín', puesto: 'Desarrolladora', salario: 45000 },
                    { nombre: 'Luis Rodríguez', puesto: 'Diseñador', salario: 40000 }
                ],
                oficinas: {
                    madrid: { direccion: 'Calle Mayor 1', empleados: 10 },
                    barcelona: { direccion: 'Paseo Gracia 2', empleados: 8 }
                }
            }
        };
        
        const resultadoXML = conversor.jsonAXML(datosEmpresa, 'empresa.xml');
        console.log('Resultado JSON → XML:', resultadoXML);
        
        // Ejemplo 4: XML a JSON
        console.log('\n📄 EJEMPLO 4: XML → JSON');
        console.log('==========================');
        
        // Crear archivo XML de ejemplo
        const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<biblioteca>
    <libros>
        <libro id="1">
            <titulo>El Quijote</titulo>
            <autor>Miguel de Cervantes</autor>
            <año>1605</año>
            <genero>Novela</genero>
        </libro>
        <libro id="2">
            <titulo>Cien años de soledad</titulo>
            <autor>Gabriel García Márquez</autor>
            <año>1967</año>
            <genero>Realismo mágico</genero>
        </libro>
    </libros>
    <ubicacion>Madrid, España</ubicacion>
</biblioteca>`;
        
        const archivoXML = path.join(conversor.directorioEntrada, 'biblioteca.xml');
        fs.writeFileSync(archivoXML, xmlContent);
        
        const resultadoXMLJSON = await conversor.xmlAJSON(archivoXML, 'biblioteca.json');
        console.log('Resultado XML → JSON:', resultadoXMLJSON);
        
        // Ejemplo 5: Validaciones y manejo de errores
        console.log('\n🛡️ EJEMPLO 5: Validaciones');
        console.log('============================');
        
        // Validar formatos
        const validaciones = [
            'archivo.json',
            'datos.csv',
            'config.xml',
            'documento.txt',
            'imagen.jpg'
        ];
        
        validaciones.forEach(archivo => {
            const validacion = conversor.validarFormato(archivo);
            console.log(`${archivo}: ${validacion.valido ? '✅ Válido' : '❌ Inválido'} - ${validacion.mensaje}`);
        });
        
        // Ejemplo 6: Información de archivos
        console.log('\n📁 EJEMPLO 6: Información de archivos');
        console.log('======================================');
        
        const archivosCreados = [
            path.join(conversor.directorioSalida, 'usuarios.csv'),
            path.join(conversor.directorioSalida, 'productos.json'),
            path.join(conversor.directorioSalida, 'empresa.xml')
        ];
        
        archivosCreados.forEach(archivo => {
            if (fs.existsSync(archivo)) {
                const info = conversor.obtenerInfoArchivo(archivo);
                console.log(`📄 ${info.nombre}:`);\n                console.log(`   - Tamaño: ${(info.tamaño / 1024).toFixed(2)} KB`);\n                console.log(`   - Formato: ${info.extension.toUpperCase()}`);\n                console.log(`   - Modificado: ${info.fechaModificacion.toLocaleString()}`);\n            }\n        });\n        \n        // Ejemplo 7: Conversiones en cadena\n        console.log('\\n🔄 EJEMPLO 7: Conversiones en cadena');\n        console.log('=====================================');\n        \n        // JSON → CSV → JSON (para verificar integridad)\n        const datosOriginales = [\n            { producto: 'Tablet', precio: 299.99, disponible: true },\n            { producto: 'Auriculares', precio: 79.99, disponible: false }\n        ];\n        \n        console.log('Datos originales:', datosOriginales);\n        \n        // Paso 1: JSON → CSV\n        const paso1 = conversor.jsonACSV(datosOriginales, 'cadena_paso1.csv');\n        console.log('Paso 1 (JSON → CSV):', paso1.exito ? '✅ Exitoso' : '❌ Fallido');\n        \n        // Paso 2: CSV → JSON\n        if (paso1.exito) {\n            const paso2 = await conversor.csvAJSON(paso1.archivo, 'cadena_paso2.json');\n            console.log('Paso 2 (CSV → JSON):', paso2.exito ? '✅ Exitoso' : '❌ Fallido');\n            \n            if (paso2.exito) {\n                console.log('Datos finales:', paso2.datos);\n                console.log('Integridad:', JSON.stringify(datosOriginales) === JSON.stringify(paso2.datos) ? '✅ Preservada' : '⚠️ Modificada');\n            }\n        }\n        \n        // Ejemplo 8: Manejo de errores\n        console.log('\\n⚠️ EJEMPLO 8: Manejo de errores');\n        console.log('=================================');\n        \n        // Error: Datos nulos\n        const errorDatos = conversor.jsonACSV(null);\n        console.log('Error datos nulos:', errorDatos.error);\n        \n        // Error: Archivo inexistente\n        const errorArchivo = await conversor.csvAJSON('archivo_inexistente.csv');\n        console.log('Error archivo inexistente:', errorArchivo.error);\n        \n        // Error: JSON inválido\n        const archivoInvalido = path.join(conversor.directorioEntrada, 'invalido.json');\n        fs.writeFileSync(archivoInvalido, '{ json: inválido }');\n        const errorJSON = conversor.leerJSON(archivoInvalido);\n        console.log('Error JSON inválido:', errorJSON.error);\n        \n        console.log('\\n✅ Todos los ejemplos ejecutados correctamente');\n        console.log('===============================================');\n        \n        // Mostrar resumen final\n        console.log('\\n📈 RESUMEN DE ARCHIVOS GENERADOS:');\n        \n        const directorios = [conversor.directorioSalida, conversor.directorioEntrada];\n        directorios.forEach(dir => {\n            if (fs.existsSync(dir)) {\n                const archivos = fs.readdirSync(dir);\n                console.log(`\\n📂 ${path.basename(dir).toUpperCase()}:`);\n                archivos.forEach(archivo => {\n                    const rutaCompleta = path.join(dir, archivo);\n                    const stats = fs.statSync(rutaCompleta);\n                    console.log(`   - ${archivo} (${(stats.size / 1024).toFixed(2)} KB)`);\n                });\n            }\n        });\n        \n    } catch (error) {\n        console.error('❌ Error en ejemplos:', error.message);\n    }\n}\n\n/**\n * Ejemplo de uso con servidor (simulación de peticiones HTTP)\n */\nfunction ejemploConServidor() {\n    console.log('\\n🌐 EJEMPLO CON SERVIDOR');\n    console.log('========================');\n    console.log('Para probar con el servidor:');\n    console.log('1. Ejecutar: node servidor.js');\n    console.log('2. Abrir: http://localhost:3001');\n    console.log('3. O usar curl:');\n    console.log('');\n    console.log('# Subir archivo');\n    console.log('curl -X POST http://localhost:3001/subir \\\\');\n    console.log('  -F \"archivo=@datos.csv\"');\n    console.log('');\n    console.log('# Convertir JSON a CSV');\n    console.log('curl -X POST http://localhost:3001/convertir/json-csv \\\\');\n    console.log('  -H \"Content-Type: application/json\" \\\\');\n    console.log('  -d \\'{\"datos\": [{\"nombre\": \"Test\"}], \"nombreArchivo\": \"test.csv\"}\\''');\n    console.log('');\n    console.log('# Listar archivos');\n    console.log('curl http://localhost:3001/archivos');\n}\n\n// Ejecutar ejemplos si el archivo se ejecuta directamente\nif (require.main === module) {\n    ejecutarEjemplos().then(() => {\n        ejemploConServidor();\n    });\n}\n\nmodule.exports = {\n    ejecutarEjemplos,\n    ejemploConServidor\n};"