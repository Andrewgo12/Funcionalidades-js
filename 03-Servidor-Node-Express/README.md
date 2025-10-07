# ⚡ Servidor Node.js con Express

Servidor web completo y robusto con Express.js, incluyendo middleware de seguridad, API REST, monitoreo y manejo de errores.

## 🚀 Características

- ✅ **Servidor Express Completo**: Configuración profesional
- ✅ **Seguridad**: Helmet, CORS, Rate Limiting
- ✅ **API REST**: Endpoints CRUD completos
- ✅ **Monitoreo**: Estado del servidor y sistema
- ✅ **Logging**: Morgan + sistema personalizado
- ✅ **Manejo de Errores**: Global y específico
- ✅ **Compresión**: GZIP automática
- ✅ **Variables de Entorno**: Configuración flexible
- ✅ **Tests Unitarios**: Cobertura completa

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Iniciar servidor
npm start

# Modo desarrollo (con nodemon)
npm run dev

# Ejecutar tests
npm test
```

## 🌐 Uso

### Servidor Web
Abrir navegador en: `http://localhost:3002`

### API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Página principal |
| GET | `/salud` | Estado del servidor |
| GET | `/sistema` | Información del sistema |
| GET | `/logs` | Logs del servidor |
| GET | `/ping` | Test de conectividad |
| GET | `/api/datos` | Obtener todos los datos |
| POST | `/api/datos` | Crear nuevo dato |
| PUT | `/api/datos/:id` | Actualizar dato |
| DELETE | `/api/datos/:id` | Eliminar dato |

### Ejemplos de Uso

**Estado del servidor:**
```bash
curl http://localhost:3002/salud
```

**Crear dato:**
```bash
curl -X POST http://localhost:3002/api/datos \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Usuario Test", "valor": 123}'
```

**Obtener datos:**
```bash
curl http://localhost:3002/api/datos
```

**Test de conectividad:**
```bash
curl http://localhost:3002/ping
```

## 📁 Estructura de Archivos

```
03-Servidor-Node-Express/
├── package.json          # Dependencias y scripts
├── servidor.js           # Servidor principal
├── index.html           # Interfaz web de monitoreo
├── .env                 # Variables de entorno
├── tests.js             # Tests unitarios
├── README.md            # Documentación
├── servidor.log         # Logs del servidor
└── public/              # Archivos estáticos
```

## 🛡️ Seguridad

### Helmet
- Protección XSS
- Content Security Policy
- Prevención de clickjacking
- Headers de seguridad

### CORS
- Orígenes permitidos configurables
- Métodos HTTP específicos
- Headers personalizados

### Rate Limiting
- Límite de peticiones por IP
- Ventana de tiempo configurable
- Mensajes de error personalizados

## 📊 Monitoreo

### Estado del Servidor
- Tiempo de actividad
- Uso de memoria
- Versión de Node.js
- Estadísticas de requests

### Información del Sistema
- Plataforma del SO
- Arquitectura del procesador
- PID del proceso
- Métricas de rendimiento

### Logging
- Logs de acceso con Morgan
- Sistema de logging personalizado
- Niveles: INFO, WARN, ERROR
- Rotación automática

## 🔧 Configuración

### Variables de Entorno (.env)

```env
PORT=3002
NODE_ENV=development
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:3002
LOG_LEVEL=info
```

### Middleware Configurado

1. **Helmet**: Seguridad HTTP
2. **Compression**: GZIP
3. **CORS**: Cross-Origin Resource Sharing
4. **Rate Limiting**: Control de tráfico
5. **Morgan**: Logging de acceso
6. **Express.json**: Parsing JSON
7. **Express.static**: Archivos estáticos

## 📝 API REST

### Estructura de Respuesta

```json
{
  "exito": true,
  "mensaje": "Operación exitosa",
  "datos": {...},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Códigos de Estado

- `200` - OK
- `201` - Creado
- `400` - Petición inválida
- `404` - No encontrado
- `429` - Demasiadas peticiones
- `500` - Error interno

## 🧪 Tests

Los tests cubren:
- Endpoints principales
- API REST completa
- Manejo de errores
- Rate limiting
- Validaciones

```bash
# Ejecutar todos los tests
npm test

# Los tests usan puerto 3003 para evitar conflictos
```

## 📈 Rendimiento

### Optimizaciones Incluidas
- Compresión GZIP
- Headers de cache
- Parsing eficiente
- Logging asíncrono
- Manejo de memoria

### Métricas Monitoreadas
- Tiempo de respuesta
- Uso de memoria
- Número de conexiones
- Errores por minuto

## 🚨 Manejo de Errores

### Tipos de Error
- Errores de validación (400)
- Recursos no encontrados (404)
- Rate limiting (429)
- Errores internos (500)

### Logging de Errores
- Stack trace completo
- Request ID para trazabilidad
- Timestamp preciso
- Información del cliente

## 🔄 Cierre Graceful

El servidor maneja señales del sistema:
- `SIGTERM` - Terminación controlada
- `SIGINT` - Interrupción (Ctrl+C)
- Cierre de conexiones activas
- Limpieza de recursos

## 🎯 Casos de Uso

- **APIs REST**: Backend para aplicaciones web/móviles
- **Microservicios**: Servicios independientes
- **Proxy/Gateway**: Punto de entrada único
- **Monitoreo**: Dashboard de estado
- **Desarrollo**: Base para proyectos Express

## 🚀 Despliegue

### Desarrollo
```bash
npm run dev  # Con nodemon para recarga automática
```

### Producción
```bash
NODE_ENV=production npm start
```

### Docker (ejemplo)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3002
CMD ["npm", "start"]
```

## 📚 Dependencias

### Principales
- `express` - Framework web
- `helmet` - Seguridad HTTP
- `cors` - Cross-Origin Resource Sharing
- `compression` - Compresión GZIP
- `morgan` - Logging HTTP

### Desarrollo
- `nodemon` - Recarga automática
- `dotenv` - Variables de entorno