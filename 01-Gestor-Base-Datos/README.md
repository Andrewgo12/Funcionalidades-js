# 🗄️ Gestor de Base de Datos JSON

Sistema completo de gestión de base de datos usando archivos JSON con interfaz web y API REST.

## 🚀 Características

- ✅ **CRUD Completo**: Crear, leer, actualizar y eliminar registros
- ✅ **API REST**: Endpoints completos con validación
- ✅ **Interfaz Web**: Panel de control intuitivo
- ✅ **Manejo de Errores**: Sistema robusto de validación y errores
- ✅ **Backups Automáticos**: Respaldo automático antes de cada escritura
- ✅ **Logging**: Sistema de auditoría completo
- ✅ **Búsquedas**: Búsqueda por campos específicos
- ✅ **Estadísticas**: Métricas de uso de la base de datos

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor
npm start
```

## 🌐 Uso

### Interfaz Web
Abrir navegador en: `http://localhost:3000`

### API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Interfaz web |
| GET | `/salud` | Estado del servidor |
| POST | `/crear/:tabla` | Crear registro |
| GET | `/obtener/:tabla/:id?` | Obtener registros |
| PUT | `/actualizar/:tabla/:id` | Actualizar registro |
| DELETE | `/eliminar/:tabla/:id` | Eliminar registro |
| GET | `/buscar/:tabla?campo=X&valor=Y` | Buscar registros |
| GET | `/estadisticas` | Estadísticas de la DB |

### Ejemplos de Uso

**Crear usuario:**
```bash
curl -X POST http://localhost:3000/crear/usuarios \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Juan", "email": "juan@email.com", "edad": 30}'
```

**Obtener todos los usuarios:**
```bash
curl http://localhost:3000/obtener/usuarios
```

**Buscar por nombre:**
```bash
curl "http://localhost:3000/buscar/usuarios?campo=nombre&valor=Juan"
```

## 📁 Estructura de Archivos

```
01-Gestor-Base-Datos/
├── package.json          # Dependencias del proyecto
├── gestorJSON.js         # Clase principal del gestor
├── servidor.js           # Servidor Express con API
├── index.html           # Interfaz web
├── README.md            # Documentación
├── datos.json           # Base de datos (se crea automáticamente)
├── gestor.log           # Archivo de logs
└── backups/             # Carpeta de backups automáticos
```

## 🛡️ Características de Seguridad

- **Validación de entrada**: Todos los datos son validados
- **Sanitización**: Nombres de tablas son sanitizados
- **Backups automáticos**: Respaldo antes de cada operación de escritura
- **Logging completo**: Auditoría de todas las operaciones
- **Manejo de errores**: Respuestas de error estructuradas
- **Límites de tamaño**: Protección contra payloads grandes

## 📊 Formato de Respuesta

Todas las respuestas siguen el formato:

```json
{
  "exito": true|false,
  "datos": {...},
  "mensaje": "Descripción",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "codigo": "CODIGO_ERROR" // Solo en errores
}
```

## 🔧 Configuración

El sistema se configura automáticamente, pero puedes personalizar:

- **Puerto**: Variable de entorno `PORT` (por defecto: 3000)
- **Archivo de datos**: Modificar en constructor de GestorJSON
- **Límite de backups**: Modificar en método `limpiarBackups()`

## 📝 Logs

Los logs se guardan en `gestor.log` con formato:
```
[2024-01-01T00:00:00.000Z] INFO: Mensaje de información
[2024-01-01T00:00:00.000Z] ERROR: Mensaje de error
[2024-01-01T00:00:00.000Z] WARN: Mensaje de advertencia
```

## 🚨 Manejo de Errores

El sistema maneja automáticamente:
- Archivos JSON corruptos (crea backup y reinicializa)
- Validación de datos de entrada
- Errores de sistema de archivos
- Límites de memoria y tamaño
- Operaciones concurrentes

## 🎯 Casos de Uso

- **Aplicaciones pequeñas**: Base de datos ligera sin servidor
- **Prototipado rápido**: Desarrollo ágil de APIs
- **Configuraciones**: Almacenamiento de configuraciones complejas
- **Cache local**: Sistema de cache persistente
- **Logs estructurados**: Almacenamiento de eventos y logs