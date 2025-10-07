# 📁 Conversor de Archivos

Herramienta completa para convertir entre formatos JSON, CSV y XML con interfaz web y API REST.

## 🚀 Características

- ✅ **Conversiones Múltiples**: JSON ↔ CSV ↔ XML
- ✅ **Interfaz Web**: Drag & drop, conversión manual
- ✅ **API REST**: Endpoints completos para integración
- ✅ **Carga de Archivos**: Soporte para archivos hasta 50MB
- ✅ **Validación Robusta**: Verificación de formatos y datos
- ✅ **Manejo de Errores**: Sistema completo de validación
- ✅ **Logging**: Auditoría de todas las operaciones
- ✅ **Limpieza Automática**: Gestión de archivos temporales

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor
npm start
```

## 🌐 Uso

### Interfaz Web
Abrir navegador en: `http://localhost:3001`

### API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Interfaz web |
| GET | `/salud` | Estado del servidor |
| POST | `/subir` | Subir archivo |
| POST | `/convertir/json-csv` | JSON → CSV |
| POST | `/convertir/csv-json` | CSV → JSON |
| POST | `/convertir/json-xml` | JSON → XML |
| POST | `/convertir/xml-json` | XML → JSON |
| GET | `/descargar/:archivo` | Descargar archivo |
| GET | `/archivos` | Listar archivos |
| DELETE | `/limpiar` | Limpiar temporales |

### Ejemplos de Uso

**Subir archivo:**
```bash
curl -X POST http://localhost:3001/subir \
  -F "archivo=@datos.csv"
```

**Convertir JSON a CSV:**
```bash
curl -X POST http://localhost:3001/convertir/json-csv \
  -H "Content-Type: application/json" \
  -d '{
    "datos": [{"nombre": "Juan", "edad": 30}],
    "nombreArchivo": "usuarios.csv"
  }'
```

**Convertir CSV a JSON:**
```bash
curl -X POST http://localhost:3001/convertir/csv-json \
  -H "Content-Type: application/json" \
  -d '{
    "archivoId": "upload_1234567890",
    "nombreSalida": "usuarios.json"
  }'
```

## 📁 Estructura de Archivos

```
02-Conversor-Archivos-DB/
├── package.json          # Dependencias
├── conversor.js          # Clase principal
├── servidor.js           # Servidor Express
├── index.html           # Interfaz web
├── README.md            # Documentación
├── uploads/             # Archivos subidos
├── salidas/             # Archivos convertidos
├── entradas/            # Archivos de entrada
└── conversor.log        # Logs del sistema
```

## 🔄 Conversiones Soportadas

### JSON → CSV
- Convierte arrays de objetos JSON a formato CSV
- Maneja campos anidados automáticamente
- Preserva tipos de datos

### CSV → JSON
- Lee archivos CSV con headers
- Limpia datos vacíos automáticamente
- Genera arrays de objetos JSON

### JSON → XML
- Estructura datos en formato XML válido
- Maneja arrays y objetos complejos
- Incluye declaración XML

### XML → JSON
- Parsea XML a objetos JavaScript
- Preserva atributos y estructura
- Maneja elementos anidados

## 🛡️ Validaciones

- **Formato de archivo**: Solo JSON, CSV, XML
- **Tamaño máximo**: 50MB por archivo
- **Estructura de datos**: Validación de JSON válido
- **Encoding**: UTF-8 automático
- **Limpieza**: Eliminación de datos vacíos

## 📊 Estadísticas

Cada conversión incluye:
- Número de registros procesados
- Número de campos/elementos
- Tamaño del archivo resultante
- Tiempo de procesamiento

## 🔧 Configuración

Variables de entorno:
- `PORT`: Puerto del servidor (por defecto: 3001)

Límites configurables:
- Tamaño máximo de archivo: 50MB
- Tiempo de vida de archivos temporales: 1 hora
- Formatos soportados: json, csv, xml

## 📝 Logs

Los logs se guardan en `conversor.log`:
```
[2024-01-01T00:00:00.000Z] INFO: Conversión JSON a CSV completada
[2024-01-01T00:00:00.000Z] ERROR: Archivo XML malformado
```

## 🚨 Manejo de Errores

- **Archivos corruptos**: Validación y reporte detallado
- **Formatos inválidos**: Verificación antes del procesamiento
- **Memoria insuficiente**: Límites de tamaño
- **Errores de red**: Reintentos automáticos

## 🎯 Casos de Uso

- **Migración de datos**: Entre diferentes sistemas
- **Análisis de datos**: Conversión para herramientas específicas
- **APIs**: Transformación de formatos de respuesta
- **Reportes**: Generación en diferentes formatos
- **Integración**: Entre sistemas con formatos diferentes

## 🔄 Flujo de Trabajo

1. **Subir archivo** → Validación automática
2. **Seleccionar conversión** → Verificación de compatibilidad
3. **Procesar datos** → Conversión con validación
4. **Generar archivo** → Formato optimizado
5. **Descargar resultado** → Archivo listo para uso

## 📈 Rendimiento

- **Archivos pequeños** (<1MB): Conversión instantánea
- **Archivos medianos** (1-10MB): <5 segundos
- **Archivos grandes** (10-50MB): <30 segundos
- **Procesamiento**: Streaming para archivos grandes