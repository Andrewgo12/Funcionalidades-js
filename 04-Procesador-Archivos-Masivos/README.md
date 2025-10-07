# 📊 Procesador de Archivos Masivos

Sistema avanzado para procesar archivos grandes usando streaming, workers paralelos y técnicas de optimización de memoria.

## 🚀 Características

- ✅ **Streaming**: Procesamiento línea por línea sin cargar todo en memoria
- ✅ **Workers Paralelos**: Procesamiento con múltiples hilos
- ✅ **Filtrado Inteligente**: Filtros personalizables con JavaScript
- ✅ **Transformaciones**: Modificación de datos en tiempo real
- ✅ **División de Archivos**: Divide archivos grandes en partes manejables
- ✅ **Combinación**: Une múltiples archivos en uno solo
- ✅ **Estadísticas**: Análisis completo de archivos
- ✅ **Interfaz Web**: Panel de control intuitivo
- ✅ **API REST**: Integración programática

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor
npm start

# Ejecutar tests
npm test
```

## 🌐 Uso

### Interfaz Web
Abrir navegador en: `http://localhost:3004`

### API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Interfaz web |
| GET | `/salud` | Estado del servidor |
| POST | `/subir` | Subir archivo |
| POST | `/procesar/lineas` | Procesar línea por línea |
| POST | `/procesar/chunks` | Procesar con workers |
| POST | `/dividir` | Dividir archivo |
| POST | `/combinar` | Combinar archivos |
| GET | `/trabajos` | Trabajos en progreso |
| GET | `/archivos` | Listar archivos |
| GET | `/descargar/:archivo` | Descargar archivo |
| DELETE | `/limpiar` | Limpiar temporales |

## 📁 Estructura de Archivos

```
04-Procesador-Archivos-Masivos/
├── package.json          # Dependencias
├── procesador.js         # Clase principal
├── servidor.js           # Servidor Express
├── index.html           # Interfaz web
├── tests.js             # Tests unitarios
├── README.md            # Documentación
├── entrada/             # Archivos de entrada
├── salida/              # Archivos procesados
├── temporal/            # Archivos temporales
└── procesador.log       # Logs del sistema
```

## ⚡ Tipos de Procesamiento

### 1. Procesamiento Línea por Línea
Ideal para archivos de texto, logs, CSV:

```javascript
// Filtrar líneas que contengan "ERROR"
const condicion = (linea, numero) => {
    return linea.includes('ERROR');
};

// Transformar líneas a mayúsculas
const transformacion = (linea, numero) => {
    return `${numero}: ${linea.toUpperCase()}`;
};
```

### 2. Procesamiento con Workers
Para archivos muy grandes usando múltiples hilos:

```javascript
// Procesar chunks en paralelo
const procesamiento = (datos, indice) => {
    return datos.replace(/\n/g, ' | ');
};
```

### 3. División de Archivos
Divide archivos grandes en partes manejables:

```bash
curl -X POST http://localhost:3004/dividir \
  -H "Content-Type: application/json" \
  -d '{"archivoId": "archivo123", "lineasPorArchivo": 10000}'
```

### 4. Combinación de Archivos
Une múltiples archivos en uno solo:

```bash
curl -X POST http://localhost:3004/combinar \
  -H "Content-Type: application/json" \
  -d '{"archivos": ["parte1", "parte2", "parte3"]}'
```

## 🔧 Configuración

### Parámetros del Procesador
- **maxWorkers**: Número máximo de workers (por defecto: CPUs disponibles)
- **chunkSize**: Tamaño de chunks en bytes (por defecto: 1MB)
- **Límite de archivo**: 500MB máximo por archivo

### Variables de Entorno
```env
PORT=3004
MAX_WORKERS=4
CHUNK_SIZE=1048576
MAX_FILE_SIZE=524288000
```

## 📊 Rendimiento

### Optimizaciones Incluidas
- **Streaming**: No carga archivos completos en memoria
- **Workers**: Procesamiento paralelo automático
- **Chunks**: División inteligente de datos
- **Buffer Management**: Gestión eficiente de memoria

### Benchmarks Típicos
- **Archivos pequeños** (<10MB): Procesamiento instantáneo
- **Archivos medianos** (10-100MB): 1-10 segundos
- **Archivos grandes** (100MB-1GB): 10-60 segundos
- **Archivos masivos** (>1GB): Procesamiento por chunks

## 🛡️ Validaciones y Seguridad

### Tipos de Archivo Soportados
- `.txt` - Archivos de texto
- `.csv` - Datos separados por comas
- `.log` - Archivos de log
- `.json` - Datos JSON
- `.xml` - Documentos XML

### Límites de Seguridad
- Tamaño máximo: 500MB por archivo
- Timeout de procesamiento: 30 minutos
- Validación de código JavaScript
- Sanitización de nombres de archivo

## 📈 Monitoreo

### Métricas Disponibles
- Trabajos en progreso
- Velocidad de procesamiento (líneas/segundo)
- Uso de memoria por worker
- Tiempo de procesamiento
- Errores y advertencias

### Logging
Todos los eventos se registran en `procesador.log`:
```
[2024-01-01T00:00:00.000Z] INFO: Procesamiento iniciado
[2024-01-01T00:00:00.000Z] INFO: Procesadas 10000 líneas
[2024-01-01T00:00:00.000Z] INFO: Procesamiento completado
```

## 🧪 Ejemplos de Uso

### Filtrar Logs de Error
```javascript
// Filtrar solo líneas que contengan errores
const filtroError = (linea) => {
    return linea.toLowerCase().includes('error') || 
           linea.toLowerCase().includes('exception');
};
```

### Transformar CSV
```javascript
// Agregar timestamp a cada línea CSV
const transformarCSV = (linea, numero) => {
    if (numero === 0) return linea; // Mantener header
    return `${new Date().toISOString()},${linea}`;
};
```

### Procesar Logs de Servidor
```javascript
// Extraer IPs de logs de Apache
const extraerIPs = (linea) => {
    const match = linea.match(/^(\d+\.\d+\.\d+\.\d+)/);
    return match ? match[1] : null;
};
```

### Análisis de Datos
```javascript
// Contar palabras específicas
let contador = 0;
const contarPalabras = (linea) => {
    if (linea.includes('usuario')) contador++;
    return `${contador}: ${linea}`;
};
```

## 🚨 Manejo de Errores

### Tipos de Error Manejados
- Archivos no encontrados
- Memoria insuficiente
- Timeout de procesamiento
- Errores en código JavaScript
- Fallos de workers

### Recuperación Automática
- Reinicio de workers fallidos
- Continuación desde último checkpoint
- Backup automático de progreso
- Limpieza de recursos

## 🎯 Casos de Uso

### Análisis de Logs
- Filtrar eventos específicos
- Extraer métricas de rendimiento
- Detectar patrones de error
- Generar reportes de actividad

### Procesamiento de Datos
- Limpieza de datasets grandes
- Transformación de formatos
- Validación de datos
- Agregación de información

### Migración de Datos
- Conversión entre formatos
- División para importación
- Combinación de fuentes
- Validación de integridad

### Análisis de Texto
- Procesamiento de documentos
- Extracción de información
- Análisis de sentimientos
- Generación de estadísticas

## 🔄 Flujo de Trabajo

1. **Subir Archivo** → Validación y análisis inicial
2. **Seleccionar Operación** → Filtrar, transformar, dividir, etc.
3. **Configurar Parámetros** → Código JavaScript personalizado
4. **Procesar** → Ejecución con streaming/workers
5. **Monitorear** → Seguimiento en tiempo real
6. **Descargar Resultado** → Archivo procesado listo

## 📚 Dependencias

### Principales
- `express` - Servidor web
- `multer` - Carga de archivos
- `readline` - Procesamiento línea por línea
- `worker_threads` - Procesamiento paralelo
- `stream` - Streaming de datos

### Nativas de Node.js
- `fs` - Sistema de archivos
- `path` - Manejo de rutas
- `os` - Información del sistema