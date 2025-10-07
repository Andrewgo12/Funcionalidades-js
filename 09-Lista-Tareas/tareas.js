/**
 * TaskMaster - Sistema de Lista de Tareas Avanzado
 * Funcionalidades: CRUD, filtros, búsqueda, prioridades, fechas límite
 */

class TaskMaster {
    constructor() {
        this.tareas = [];
        this.filtroActual = 'todas';
        this.busquedaActual = '';
        this.tareaEditando = null;
        
        this.inicializar();
    }

    /**
     * Inicializa la aplicación
     */
    inicializar() {
        this.cargarTareasLocalStorage();
        this.configurarEventos();
        this.renderizarTareas();
        this.actualizarEstadisticas();
        this.configurarFechaLimite();
    }

    /**
     * Configura eventos de la interfaz
     */
    configurarEventos() {
        // Agregar nueva tarea
        document.getElementById('btn-agregar').addEventListener('click', () => this.agregarTarea());
        document.getElementById('input-tarea').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.agregarTarea();
        });

        // Filtros
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.cambiarFiltro(e.target.dataset.filtro);
            });
        });

        // Búsqueda
        document.getElementById('buscar-tarea').addEventListener('input', (e) => {
            this.busquedaActual = e.target.value.toLowerCase();
            this.renderizarTareas();
        });

        // Acciones masivas
        document.getElementById('btn-completar-todas').addEventListener('click', () => this.completarTodas());
        document.getElementById('btn-eliminar-completadas').addEventListener('click', () => this.eliminarCompletadas());
        document.getElementById('btn-exportar').addEventListener('click', () => this.exportarTareas());

        // Modal
        document.querySelector('.cerrar').addEventListener('click', () => this.cerrarModal());
        document.querySelector('.btn-cancelar').addEventListener('click', () => this.cerrarModal());
        document.getElementById('form-editar').addEventListener('submit', (e) => this.guardarEdicion(e));

        // Cerrar modal al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.cerrarModal();
            }
        });
    }

    /**
     * Configura fecha límite por defecto (mañana)
     */
    configurarFechaLimite() {
        const mañana = new Date();
        mañana.setDate(mañana.getDate() + 1);
        document.getElementById('fecha-limite').value = mañana.toISOString().split('T')[0];
    }

    /**
     * Agrega nueva tarea
     */
    agregarTarea() {
        const texto = document.getElementById('input-tarea').value.trim();
        const prioridad = document.getElementById('prioridad-tarea').value;
        const fechaLimite = document.getElementById('fecha-limite').value;

        if (!texto) {
            this.mostrarNotificacion('Por favor ingresa el texto de la tarea', 'error');
            return;
        }

        const nuevaTarea = {
            id: Date.now(),
            texto,
            completada: false,
            prioridad,
            fechaLimite: fechaLimite || null,
            fechaCreacion: new Date().toISOString(),
            notas: ''
        };

        this.tareas.unshift(nuevaTarea);
        this.guardarTareasLocalStorage();
        this.limpiarFormulario();
        this.renderizarTareas();
        this.actualizarEstadisticas();
        this.mostrarNotificacion('Tarea agregada exitosamente', 'success');
    }

    /**
     * Limpia el formulario de nueva tarea
     */
    limpiarFormulario() {
        document.getElementById('input-tarea').value = '';
        document.getElementById('prioridad-tarea').value = 'media';
        this.configurarFechaLimite();
    }

    /**
     * Cambia el filtro activo
     */
    cambiarFiltro(filtro) {
        this.filtroActual = filtro;
        
        // Actualizar botones
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            btn.classList.remove('activo');
        });
        document.querySelector(`[data-filtro="${filtro}"]`).classList.add('activo');
        
        this.renderizarTareas();
    }

    /**
     * Filtra tareas según criterios
     */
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
            tareasFiltradas = tareasFiltradas.filter(t => 
                t.texto.toLowerCase().includes(this.busquedaActual) ||
                (t.notas && t.notas.toLowerCase().includes(this.busquedaActual))
            );
        }

        return tareasFiltradas;
    }

    /**
     * Renderiza la lista de tareas
     */
    renderizarTareas() {
        const container = document.getElementById('lista-tareas');
        const tareasFiltradas = this.filtrarTareas();

        if (tareasFiltradas.length === 0) {
            container.innerHTML = `
                <div class="lista-vacia">
                    <h3>📝 No hay tareas</h3>
                    <p>${this.busquedaActual ? 'No se encontraron tareas con ese criterio' : 'Agrega tu primera tarea para comenzar'}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = tareasFiltradas.map(tarea => this.crearElementoTarea(tarea)).join('');
    }

    /**
     * Crea elemento HTML de tarea
     */
    crearElementoTarea(tarea) {
        const fechaLimite = tarea.fechaLimite ? new Date(tarea.fechaLimite) : null;
        const hoy = new Date();
        const esVencida = fechaLimite && fechaLimite < hoy && !tarea.completada;
        
        const fechaTexto = fechaLimite ? 
            `📅 ${fechaLimite.toLocaleDateString('es-ES', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
            })}` : '';

        return `
            <div class="tarea ${tarea.completada ? 'completada' : ''}" data-id="${tarea.id}">
                <input type="checkbox" class="tarea-checkbox" 
                       ${tarea.completada ? 'checked' : ''} 
                       onchange="taskMaster.toggleCompletada(${tarea.id})">
                
                <div class="tarea-contenido">
                    <div class="tarea-texto">${this.escaparHTML(tarea.texto)}</div>
                    <div class="tarea-meta">
                        <span class="prioridad ${tarea.prioridad}">
                            ${this.obtenerIconoPrioridad(tarea.prioridad)} ${tarea.prioridad.toUpperCase()}
                        </span>
                        ${fechaTexto ? `<span class="fecha-limite ${esVencida ? 'vencida' : ''}">${fechaTexto}</span>` : ''}
                        ${esVencida ? '<span style="color: #e53e3e; font-weight: bold;">⚠️ VENCIDA</span>' : ''}
                        <span class="fecha-creacion">
                            ➕ ${new Date(tarea.fechaCreacion).toLocaleDateString('es-ES')}
                        </span>
                    </div>
                    ${tarea.notas ? `<div class="tarea-notas" style="margin-top: 0.5rem; font-style: italic; color: #666;">${this.escaparHTML(tarea.notas)}</div>` : ''}
                </div>
                
                <div class="tarea-acciones">
                    <button class="btn-accion btn-editar" onclick="taskMaster.editarTarea(${tarea.id})" title="Editar">
                        ✏️
                    </button>
                    <button class="btn-accion btn-eliminar" onclick="taskMaster.eliminarTarea(${tarea.id})" title="Eliminar">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Obtiene icono de prioridad
     */
    obtenerIconoPrioridad(prioridad) {
        const iconos = {
            alta: '🔴',
            media: '🟡',
            baja: '🟢'
        };
        return iconos[prioridad] || '🟡';
    }

    /**
     * Escapa HTML para prevenir XSS
     */
    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }

    /**
     * Alterna estado completada de tarea
     */
    toggleCompletada(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (tarea) {
            tarea.completada = !tarea.completada;
            this.guardarTareasLocalStorage();
            this.actualizarEstadisticas();
            this.mostrarNotificacion(
                tarea.completada ? 'Tarea completada ✅' : 'Tarea marcada como pendiente',
                'success'
            );
        }
    }

    /**
     * Elimina tarea
     */
    eliminarTarea(id) {
        if (confirm('¿Estás seguro de eliminar esta tarea?')) {
            this.tareas = this.tareas.filter(t => t.id !== id);
            this.guardarTareasLocalStorage();
            this.renderizarTareas();
            this.actualizarEstadisticas();
            this.mostrarNotificacion('Tarea eliminada', 'success');
        }
    }

    /**
     * Edita tarea
     */
    editarTarea(id) {
        const tarea = this.tareas.find(t => t.id === id);
        if (!tarea) return;

        this.tareaEditando = tarea;
        
        // Llenar formulario de edición
        document.getElementById('editar-texto').value = tarea.texto;
        document.getElementById('editar-prioridad').value = tarea.prioridad;
        document.getElementById('editar-fecha').value = tarea.fechaLimite || '';
        document.getElementById('editar-notas').value = tarea.notas || '';
        
        // Mostrar modal
        document.getElementById('modal-editar').style.display = 'block';
    }

    /**
     * Guarda edición de tarea
     */
    guardarEdicion(e) {
        e.preventDefault();
        
        if (!this.tareaEditando) return;

        const texto = document.getElementById('editar-texto').value.trim();
        if (!texto) {
            this.mostrarNotificacion('El texto de la tarea es requerido', 'error');
            return;
        }

        this.tareaEditando.texto = texto;
        this.tareaEditando.prioridad = document.getElementById('editar-prioridad').value;
        this.tareaEditando.fechaLimite = document.getElementById('editar-fecha').value || null;
        this.tareaEditando.notas = document.getElementById('editar-notas').value.trim();

        this.guardarTareasLocalStorage();
        this.renderizarTareas();
        this.cerrarModal();
        this.mostrarNotificacion('Tarea actualizada exitosamente', 'success');
    }

    /**
     * Cierra modal de edición
     */
    cerrarModal() {
        document.getElementById('modal-editar').style.display = 'none';
        this.tareaEditando = null;
    }

    /**
     * Completa todas las tareas pendientes
     */
    completarTodas() {
        const pendientes = this.tareas.filter(t => !t.completada);
        if (pendientes.length === 0) {
            this.mostrarNotificacion('No hay tareas pendientes', 'info');
            return;
        }

        if (confirm(`¿Completar ${pendientes.length} tareas pendientes?`)) {
            pendientes.forEach(t => t.completada = true);
            this.guardarTareasLocalStorage();
            this.renderizarTareas();
            this.actualizarEstadisticas();
            this.mostrarNotificacion(`${pendientes.length} tareas completadas`, 'success');
        }
    }

    /**
     * Elimina todas las tareas completadas
     */
    eliminarCompletadas() {
        const completadas = this.tareas.filter(t => t.completada);
        if (completadas.length === 0) {
            this.mostrarNotificacion('No hay tareas completadas para eliminar', 'info');
            return;
        }

        if (confirm(`¿Eliminar ${completadas.length} tareas completadas?`)) {
            this.tareas = this.tareas.filter(t => !t.completada);
            this.guardarTareasLocalStorage();
            this.renderizarTareas();
            this.actualizarEstadisticas();
            this.mostrarNotificacion(`${completadas.length} tareas eliminadas`, 'success');
        }
    }

    /**
     * Exporta tareas a archivo JSON
     */
    exportarTareas() {
        if (this.tareas.length === 0) {
            this.mostrarNotificacion('No hay tareas para exportar', 'info');
            return;
        }

        const datos = {
            tareas: this.tareas,
            fechaExportacion: new Date().toISOString(),
            totalTareas: this.tareas.length
        };

        const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tareas_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.mostrarNotificacion('Tareas exportadas exitosamente', 'success');
    }

    /**
     * Actualiza estadísticas
     */
    actualizarEstadisticas() {
        const total = this.tareas.length;
        const completadas = this.tareas.filter(t => t.completada).length;
        const pendientes = total - completadas;
        const progreso = total > 0 ? Math.round((completadas / total) * 100) : 0;

        document.getElementById('total-tareas').textContent = total;
        document.getElementById('tareas-pendientes').textContent = pendientes;
        document.getElementById('tareas-completadas').textContent = completadas;
        document.getElementById('progreso').textContent = `${progreso}%`;
    }

    /**
     * Guarda tareas en localStorage
     */
    guardarTareasLocalStorage() {
        try {
            localStorage.setItem('taskmaster-tareas', JSON.stringify(this.tareas));
        } catch (error) {
            console.error('Error guardando tareas:', error);
            this.mostrarNotificacion('Error al guardar tareas', 'error');
        }
    }

    /**
     * Carga tareas desde localStorage
     */
    cargarTareasLocalStorage() {
        try {
            const tareasGuardadas = localStorage.getItem('taskmaster-tareas');
            if (tareasGuardadas) {
                this.tareas = JSON.parse(tareasGuardadas);
            }
        } catch (error) {
            console.error('Error cargando tareas:', error);
            this.tareas = [];
        }
    }

    /**
     * Muestra notificación
     */
    mostrarNotificacion(mensaje, tipo = 'info') {
        const colores = {
            success: '#48bb78',
            error: '#f56565',
            info: '#4299e1'
        };

        const notificacion = document.createElement('div');
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colores[tipo]};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1001;
            font-weight: bold;
            animation: slideInRight 0.3s ease;
        `;
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notificacion.remove(), 300);
        }, 3000);
    }
}

// Instancia global
const taskMaster = new TaskMaster();

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);