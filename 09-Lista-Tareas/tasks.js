/**
 * Lógica principal de tareas para TaskMaster
 */
class TaskManager {
    constructor() {
        this.tareas = [];
        this.filtroActual = 'todas';
        this.busquedaActual = '';
        this.tareaEditando = null;
    }

    // Crear nueva tarea
    crearTarea(texto, prioridad = 'media', fechaLimite = null) {
        const nuevaTarea = {
            id: Date.now() + Math.random(),
            texto: texto.trim(),
            completada: false,
            prioridad,
            fechaLimite,
            fechaCreacion: new Date().toISOString(),
            notas: ''
        };

        this.tareas.unshift(nuevaTarea);
        return nuevaTarea;
    }

    // Obtener tarea por ID
    obtenerTarea(id) {
        return this.tareas.find(t => t.id === id);
    }

    // Actualizar tarea
    actualizarTarea(id, datos) {
        const tarea = this.obtenerTarea(id);
        if (!tarea) return false;

        Object.assign(tarea, datos);
        return true;
    }

    // Eliminar tarea
    eliminarTarea(id) {
        const index = this.tareas.findIndex(t => t.id === id);
        if (index === -1) return false;

        this.tareas.splice(index, 1);
        return true;
    }

    // Toggle completada
    toggleCompletada(id) {
        const tarea = this.obtenerTarea(id);
        if (!tarea) return false;

        tarea.completada = !tarea.completada;
        return tarea.completada;
    }

    // Filtrar tareas
    filtrarTareas() {
        let tareasFiltradas = [...this.tareas];

        // Filtro por estado
        switch (this.filtroActual) {
            case 'pendientes':
                tareasFiltradas = tareasFiltradas.filter(t => !t.completada);
                break;
            case 'completadas':
                tareasFiltradas = tareasFiltradas.filter(t => t.completada);
                break;
            case 'alta':
                tareasFiltradas = tareasFiltradas.filter(t => t.prioridad === 'alta');
                break;
        }

        // Filtro por búsqueda
        if (this.busquedaActual) {
            const busqueda = this.busquedaActual.toLowerCase();
            tareasFiltradas = tareasFiltradas.filter(t => 
                t.texto.toLowerCase().includes(busqueda) ||
                (t.notas && t.notas.toLowerCase().includes(busqueda))
            );
        }

        return tareasFiltradas;
    }

    // Obtener estadísticas
    obtenerEstadisticas() {
        const total = this.tareas.length;
        const completadas = this.tareas.filter(t => t.completada).length;
        const pendientes = total - completadas;
        const progreso = total > 0 ? Math.round((completadas / total) * 100) : 0;

        return { total, completadas, pendientes, progreso };
    }

    // Completar todas las tareas pendientes
    completarTodas() {
        const pendientes = this.tareas.filter(t => !t.completada);
        pendientes.forEach(t => t.completada = true);
        return pendientes.length;
    }

    // Eliminar todas las completadas
    eliminarCompletadas() {
        const completadas = this.tareas.filter(t => t.completada);
        this.tareas = this.tareas.filter(t => !t.completada);
        return completadas.length;
    }

    // Obtener tareas vencidas
    obtenerTareasVencidas() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        return this.tareas.filter(t => {
            if (t.completada || !t.fechaLimite) return false;
            const fechaLimite = new Date(t.fechaLimite);
            return fechaLimite < hoy;
        });
    }

    // Obtener tareas por vencer (próximos 3 días)
    obtenerTareasPorVencer() {
        const hoy = new Date();
        const tresDias = new Date();
        tresDias.setDate(hoy.getDate() + 3);

        return this.tareas.filter(t => {
            if (t.completada || !t.fechaLimite) return false;
            const fechaLimite = new Date(t.fechaLimite);
            return fechaLimite >= hoy && fechaLimite <= tresDias;
        });
    }

    // Ordenar tareas
    ordenarTareas(criterio = 'fecha') {
        switch (criterio) {
            case 'prioridad':
                const prioridadOrden = { alta: 3, media: 2, baja: 1 };
                this.tareas.sort((a, b) => {
                    if (a.completada !== b.completada) {
                        return a.completada ? 1 : -1;
                    }
                    return prioridadOrden[b.prioridad] - prioridadOrden[a.prioridad];
                });
                break;
            case 'alfabetico':
                this.tareas.sort((a, b) => {
                    if (a.completada !== b.completada) {
                        return a.completada ? 1 : -1;
                    }
                    return a.texto.localeCompare(b.texto);
                });
                break;
            case 'fecha':
            default:
                this.tareas.sort((a, b) => {
                    if (a.completada !== b.completada) {
                        return a.completada ? 1 : -1;
                    }
                    return new Date(b.fechaCreacion) - new Date(a.fechaCreacion);
                });
                break;
        }
    }

    // Buscar tareas
    buscarTareas(termino) {
        this.busquedaActual = termino.toLowerCase();
        return this.filtrarTareas();
    }

    // Cambiar filtro
    cambiarFiltro(filtro) {
        this.filtroActual = filtro;
        return this.filtrarTareas();
    }

    // Validar tarea
    validarTarea(texto, prioridad, fechaLimite) {
        const errores = [];

        if (!texto || texto.trim().length === 0) {
            errores.push('El texto de la tarea es requerido');
        }

        if (texto && texto.trim().length > 100) {
            errores.push('El texto no puede exceder 100 caracteres');
        }

        if (prioridad && !['alta', 'media', 'baja'].includes(prioridad)) {
            errores.push('Prioridad inválida');
        }

        if (fechaLimite) {
            const fecha = new Date(fechaLimite);
            if (isNaN(fecha.getTime())) {
                errores.push('Fecha límite inválida');
            }
        }

        return {
            valido: errores.length === 0,
            errores
        };
    }
}