/**
 * Aplicación principal TaskMaster
 * Coordina todos los módulos y maneja la interacción del usuario
 */
class TaskMasterApp {
    constructor() {
        this.taskManager = new TaskManager();
        this.domHandler = new DOMHandler();
        this.storageHandler = new StorageHandler();
        this.notificationHandler = new NotificationHandler();
        this.modalHandler = new ModalHandler();
        
        this.inicializar();
    }

    inicializar() {
        this.cargarTareas();
        this.configurarEventos();
        this.renderizar();
        this.configurarFechaLimite();
    }

    configurarEventos() {
        // Formulario principal
        this.domHandler.elementos.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.agregarTarea();
        });

        // Filtros
        document.querySelectorAll('.filters__button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.cambiarFiltro(e.target.dataset.filtro);
            });
        });

        // Búsqueda
        this.domHandler.elementos.buscarTarea.addEventListener('input', (e) => {
            this.taskManager.busquedaActual = e.target.value.toLowerCase();
            this.renderizar();
        });

        // Acciones masivas
        document.getElementById('btn-completar-todas').addEventListener('click', () => {
            this.completarTodas();
        });

        document.getElementById('btn-eliminar-completadas').addEventListener('click', () => {
            this.eliminarCompletadas();
        });

        document.getElementById('btn-exportar').addEventListener('click', () => {
            this.exportarTareas();
        });

        // Modal de edición
        this.modalHandler.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.guardarEdicion();
        });
    }

    configurarFechaLimite() {
        const mañana = new Date();
        mañana.setDate(mañana.getDate() + 1);
        this.domHandler.elementos.fechaLimite.value = mañana.toISOString().split('T')[0];
    }

    agregarTarea() {
        const texto = this.domHandler.elementos.inputTarea.value.trim();
        const prioridad = this.domHandler.elementos.prioridadTarea.value;
        const fechaLimite = this.domHandler.elementos.fechaLimite.value || null;

        // Validar
        const validacion = this.taskManager.validarTarea(texto, prioridad, fechaLimite);
        if (!validacion.valido) {
            this.notificationHandler.error(validacion.errores[0]);
            return;
        }

        // Crear tarea
        const nuevaTarea = this.taskManager.crearTarea(texto, prioridad, fechaLimite);
        
        // Guardar y actualizar
        this.guardarTareas();
        this.domHandler.limpiarFormulario();
        this.configurarFechaLimite();
        this.renderizar();
        
        this.notificationHandler.exito('Tarea agregada exitosamente');
    }

    toggleTarea(id) {
        const completada = this.taskManager.toggleCompletada(id);
        this.guardarTareas();
        this.renderizar();
        
        const mensaje = completada ? 'Tarea completada ✅' : 'Tarea marcada como pendiente';
        this.notificationHandler.exito(mensaje);
    }

    eliminarTarea(id) {
        const tarea = this.taskManager.obtenerTarea(id);
        if (!tarea) return;

        if (confirm(`¿Estás seguro de eliminar "${tarea.texto}"?`)) {
            this.taskManager.eliminarTarea(id);
            this.guardarTareas();
            this.renderizar();
            this.notificationHandler.exito('Tarea eliminada');
        }
    }

    editarTarea(id) {
        const tarea = this.taskManager.obtenerTarea(id);
        if (!tarea) return;

        this.taskManager.tareaEditando = tarea;
        this.modalHandler.abrir(tarea);
    }

    guardarEdicion() {
        const validacion = this.modalHandler.validarFormulario();
        if (!validacion.valido) {
            this.notificationHandler.error(validacion.error);
            return;
        }

        const tarea = this.taskManager.tareaEditando;
        if (!tarea) return;

        // Actualizar tarea
        this.taskManager.actualizarTarea(tarea.id, validacion.datos);
        
        // Guardar y actualizar
        this.guardarTareas();
        this.renderizar();
        this.modalHandler.cerrar();
        this.taskManager.tareaEditando = null;
        
        this.notificationHandler.exito('Tarea actualizada exitosamente');
    }

    cambiarFiltro(filtro) {
        this.taskManager.filtroActual = filtro;
        
        // Actualizar botones
        document.querySelectorAll('.filters__button').forEach(btn => {
            btn.classList.remove('filters__button--active');
        });
        document.querySelector(`[data-filtro="${filtro}"]`).classList.add('filters__button--active');
        
        this.renderizar();
    }

    completarTodas() {
        const pendientes = this.taskManager.tareas.filter(t => !t.completada);
        if (pendientes.length === 0) {
            this.notificationHandler.info('No hay tareas pendientes');
            return;
        }

        if (confirm(`¿Completar ${pendientes.length} tareas pendientes?`)) {
            const completadas = this.taskManager.completarTodas();
            this.guardarTareas();
            this.renderizar();
            this.notificationHandler.exito(`${completadas} tareas completadas`);
        }
    }

    eliminarCompletadas() {
        const completadas = this.taskManager.tareas.filter(t => t.completada);
        if (completadas.length === 0) {
            this.notificationHandler.info('No hay tareas completadas para eliminar');
            return;
        }

        if (confirm(`¿Eliminar ${completadas.length} tareas completadas?`)) {
            const eliminadas = this.taskManager.eliminarCompletadas();
            this.guardarTareas();
            this.renderizar();
            this.notificationHandler.exito(`${eliminadas} tareas eliminadas`);
        }
    }

    exportarTareas() {
        if (this.taskManager.tareas.length === 0) {
            this.notificationHandler.info('No hay tareas para exportar');
            return;
        }

        const exito = this.storageHandler.exportarTareas(this.taskManager.tareas);
        if (exito) {
            this.notificationHandler.exito('Tareas exportadas exitosamente');
        } else {
            this.notificationHandler.error('Error al exportar tareas');
        }
    }

    renderizar() {
        const tareasFiltradas = this.taskManager.filtrarTareas();
        const estadisticas = this.taskManager.obtenerEstadisticas();
        
        this.domHandler.renderizarTareas(tareasFiltradas);
        this.domHandler.actualizarEstadisticas(estadisticas);
    }

    cargarTareas() {
        this.taskManager.tareas = this.storageHandler.cargarTareas();
    }

    guardarTareas() {
        const exito = this.storageHandler.guardarTareas(this.taskManager.tareas);
        if (!exito) {
            this.notificationHandler.error('Error al guardar tareas');
        }
    }

    // Métodos para verificar tareas vencidas
    verificarTareasVencidas() {
        const vencidas = this.taskManager.obtenerTareasVencidas();
        if (vencidas.length > 0) {
            this.notificationHandler.advertencia(
                `Tienes ${vencidas.length} tarea(s) vencida(s)`,
                5000
            );
        }
    }

    verificarTareasPorVencer() {
        const porVencer = this.taskManager.obtenerTareasPorVencer();
        if (porVencer.length > 0) {
            this.notificationHandler.info(
                `${porVencer.length} tarea(s) vencen en los próximos 3 días`,
                4000
            );
        }
    }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TaskMasterApp();
    
    // Verificar tareas vencidas después de cargar
    setTimeout(() => {
        app.verificarTareasVencidas();
        app.verificarTareasPorVencer();
    }, 1000);
});