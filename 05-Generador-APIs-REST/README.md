# 🔧 Generador de APIs REST

Sistema completo para generar APIs REST automáticamente con CRUD, validaciones, documentación Swagger y endpoints dinámicos.

## 🚀 Características

- ✅ **Generación Automática**: Crea APIs REST completas con configuración simple
- ✅ **CRUD Completo**: Create, Read, Update, Delete automático
- ✅ **Validaciones Joi**: Esquemas de validación robustos
- ✅ **Documentación Swagger**: OpenAPI 3.0 automática
- ✅ **Endpoints Dinámicos**: Rutas generadas automáticamente
- ✅ **Paginación**: Sistema de paginación integrado
- ✅ **Filtros**: Filtrado por cualquier campo
- ✅ **Ordenamiento**: Ordenamiento ascendente/descendente
- ✅ **Interfaz Web**: Panel de control intuitivo
- ✅ **Persistencia**: APIs guardadas automáticamente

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
Abrir navegador en: `http://localhost:3005`

### Documentación Swagger
Documentación interactiva: `http://localhost:3005/docs`

## 📋 API Endpoints

### Administración
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Interfaz web |
| GET | `/salud` | Estado del servidor |
| GET | `/docs` | Documentación Swagger |
| GET | `/admin/apis` | Listar APIs creadas |
| POST | `/admin/apis` | Crear nueva API |
| GET | `/admin/apis/:nombre` | Documentación de API |
| DELETE | `/admin/apis/:nombre` | Eliminar API |

### APIs Dinámicas
Para cada API creada se generan automáticamente:

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/{nombre}` | Listar todos los registros |
| POST | `/api/{nombre}` | Crear nuevo registro |
| GET | `/api/{nombre}/{id}` | Obtener registro por ID |
| PUT | `/api/{nombre}/{id}` | Actualizar registro completo |
| PATCH | `/api/{nombre}/{id}` | Actualizar registro parcial |
| DELETE | `/api/{nombre}/{id}` | Eliminar registro |

## 🔧 Crear una API

### Ejemplo: API de Usuarios

```bash
curl -X POST http://localhost:3005/admin/apis \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "usuarios",
    "configuracion": {
      "descripcion": "API para gestionar usuarios",
      "version": "1.0.0",
      "campos": {
        "nombre": {
          "tipo": "string",
          "requerido": true,
          "descripcion": "Nombre completo del usuario"
        },
        "email": {
          "tipo": "email",
          "requerido": true,
          "descripcion": "Email del usuario"
        },
        "edad": {
          "tipo": "number",
          "requerido": false,
          "minimo": 0,
          "maximo": 120
        },
        "activo": {
          "tipo": "boolean",
          "requerido": false,
          "defecto": true
        }
      },
      "paginacion": true,
      "filtros": true,
      "ordenamiento": true
    }
  }'
```

### Tipos de Campo Soportados

- **string**: Texto general
- **number**: Números (enteros o decimales)
- **boolean**: Verdadero/falso
- **date**: Fechas
- **email**: Emails con validación
- **array**: Arrays de elementos

### Opciones de Validación

```json
{
  "campo": {
    "tipo": "string",
    "requerido": true,
    "minimo": 3,
    "maximo": 50,
    "patron": "^[a-zA-Z]+$",
    "defecto": "valor_por_defecto",
    "descripcion": "Descripción del campo"
  }
}
```

## 📊 Usar las APIs Generadas

### Crear Usuario
```bash
curl -X POST http://localhost:3005/api/usuarios \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@email.com",
    "edad": 30,
    "activo": true
  }'
```

### Listar Usuarios con Paginación
```bash
curl "http://localhost:3005/api/usuarios?page=1&limit=10"
```

### Filtrar Usuarios
```bash
curl "http://localhost:3005/api/usuarios?nombre=Juan&activo=true"
```

### Ordenar Usuarios
```bash
curl "http://localhost:3005/api/usuarios?sort=edad&order=desc"
```

### Obtener Usuario por ID
```bash
curl http://localhost:3005/api/usuarios/1
```

### Actualizar Usuario
```bash
curl -X PUT http://localhost:3005/api/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez Actualizado",
    "email": "juan.nuevo@email.com",
    "edad": 31,
    "activo": true
  }'
```

### Actualizar Parcialmente
```bash
curl -X PATCH http://localhost:3005/api/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{"edad": 32}'
```

### Eliminar Usuario
```bash
curl -X DELETE http://localhost:3005/api/usuarios/1
```

## 📁 Estructura de Archivos

```
05-Generador-APIs-REST/
├── package.json          # Dependencias
├── generador.js          # Clase principal
├── servidor.js           # Servidor Express con Swagger
├── index.html           # Interfaz web
├── tests.js             # Tests unitarios
├── README.md            # Documentación
├── apis_generadas/      # APIs persistidas
└── generador.log        # Logs del sistema
```

## 🛡️ Validaciones

### Validación Automática
Todas las APIs generadas incluyen validación automática usando Joi:

- **Tipos de datos**: Validación estricta de tipos
- **Campos requeridos**: Verificación obligatoria
- **Rangos numéricos**: Mínimos y máximos
- **Patrones de texto**: Expresiones regulares
- **Emails**: Validación de formato de email
- **Fechas**: Validación de fechas válidas

### Respuestas de Error
```json
{
  "exito": false,
  "error": "Datos inválidos",
  "detalles": [
    "\"email\" must be a valid email",
    "\"edad\" must be greater than or equal to 0"
  ],
  "codigo": "VALIDATION_ERROR",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 📚 Documentación Swagger

### Generación Automática
Cada API genera automáticamente:

- **Esquemas**: Definición de modelos de datos
- **Endpoints**: Documentación de todas las rutas
- **Parámetros**: Query params, path params, body
- **Respuestas**: Códigos de estado y ejemplos
- **Validaciones**: Restricciones y formatos

### Acceso a Documentación
- **Swagger UI**: `/docs` - Interfaz interactiva
- **JSON**: `/admin/apis/{nombre}` - Especificación OpenAPI

## 🔄 Persistencia

### Almacenamiento Automático
- Las APIs se guardan automáticamente en archivos JSON
- Recarga automática al reiniciar el servidor
- Backup de datos incluido en cada operación

### Estructura de Datos
```json
{
  "nombre": "usuarios",
  "configuracion": {...},
  "datos": [...],
  "contadorId": 1,
  "fechaCreacion": "2024-01-01T00:00:00.000Z",
  "rutas": {...},
  "documentacion": {...}
}
```

## 📈 Características Avanzadas

### Paginación
```javascript
// Respuesta con paginación
{
  "exito": true,
  "datos": [...],
  "total": 100,
  "pagina": 1,
  "limite": 10,
  "totalPaginas": 10
}
```

### Filtros Dinámicos
- Filtrado por cualquier campo definido
- Búsqueda parcial (case-insensitive)
- Múltiples filtros simultáneos

### Ordenamiento
- Ascendente/descendente
- Por cualquier campo
- Combinable con filtros y paginación

## 🚨 Manejo de Errores

### Códigos de Error
- `VALIDATION_ERROR`: Datos inválidos
- `NOT_FOUND`: Recurso no encontrado
- `DATOS_REQUERIDOS`: Faltan datos obligatorios
- `ERROR_INTERNO`: Error del servidor

### Logging
Todos los eventos se registran en `generador.log`:
```
[2024-01-01T00:00:00.000Z] INFO: API 'usuarios' creada exitosamente
[2024-01-01T00:00:00.000Z] ERROR: Error al crear API: Nombre requerido
```

## 🎯 Casos de Uso

### Prototipado Rápido
- Crear APIs de prueba en minutos
- Validar modelos de datos
- Generar documentación automática

### Microservicios
- APIs independientes por dominio
- Escalabilidad horizontal
- Documentación consistente

### Desarrollo Ágil
- Iteración rápida de esquemas
- Testing automático de endpoints
- Integración con frontend

### Educación
- Aprender conceptos REST
- Entender validaciones
- Practicar con APIs reales

## 🔧 Configuración Avanzada

### Variables de Entorno
```env
PORT=3005
NODE_ENV=development
```

### Personalización
- Middleware personalizado por API
- Validaciones complejas con Joi
- Hooks pre/post operaciones

## 📚 Dependencias

### Principales
- `express` - Framework web
- `joi` - Validación de esquemas
- `swagger-jsdoc` - Generación de documentación
- `swagger-ui-express` - Interfaz Swagger
- `helmet` - Seguridad HTTP
- `cors` - Cross-Origin Resource Sharing

## 🚀 Roadmap

### Próximas Características
- [ ] Autenticación JWT
- [ ] Relaciones entre APIs
- [ ] Webhooks automáticos
- [ ] Exportación de código
- [ ] Plantillas predefinidas
- [ ] Métricas de uso