/**
 * Manejador del DOM para TaskMaster
 */
class DOMHandler {
    constructor() {
        this.elementos = {
            form: document.getElementById('task-form'),
            inputTarea: document.getElementById('input-tarea'),
            prioridadTarea: document.getElementById('prioridad-tarea'),
            fechaLimite: document.getElementById('fecha-limite'),
            listaTareas: document.getElementById('lista-tareas'),
            buscarTarea: document.getElementById('buscar-tarea'),
            totalTareas: document.getElementById('total-tareas'),
            tareasPendientes: document.getElementById('tareas-pendientes'),
            tareasCompletadas: document.getElementById('tareas-completadas'),
            progreso: document.getElementById('progreso')
        };
    }

    actualizarEstadisticas(stats) {
        this.elementos.totalTareas.textContent = stats.total;
        this.elementos.tareasPendientes.textContent = stats.pendientes;
        this.elementos.tareasCompletadas.textContent = stats.completadas;
        this.elementos.progreso.textContent = `${stats.progreso}%`;
    }

    limpiarFormulario() {
        this.elementos.inputTarea.value = '';
        this.elementos.prioridadTarea.value = 'media';
        const mañana = new Date();
        mañana.setDate(mañana.getDate() + 1);
        this.elementos.fechaLimite.value = mañana.toISOString().split('T')[0];
    }

    renderizarTareas(tareas) {
        if (tareas.length === 0) {
            this.elementos.listaTareas.innerHTML = `
                <div class="empty-state">
                    <h3 class="empty-state__title">📝 No hay tareas</h3>
                    <p>Agrega tu primera tarea para comenzar</p>
                </div>
            `;
            return;
        }

        this.elementos.listaTareas.innerHTML = tareas.map(tarea => this.crearTareaHTML(tarea)).join('');
    }

    crearTareaHTML(tarea) {
        const fechaLimite = tarea.fechaLimite ? new Date(tarea.fechaLimite) : null;
        const hoy = new Date();
        const esVencida = fechaLimite && fechaLimite < hoy && !tarea.completada;
        
        return `
            <div class="task ${tarea.completada ? 'task--completed' : ''}" data-id="${tarea.id}">
                <input type="checkbox" class="task__checkbox" 
                       ${tarea.completada ? 'checked' : ''} 
                       onchange="app.toggleTarea(${tarea.id})">
                
                <div class="task__content">
                    <div class="task__text">${this.escaparHTML(tarea.texto)}</div>
                    <div class="task__meta">
                        <span class="task__priority task__priority--${tarea.prioridad}">
                            ${this.obtenerIconoPrioridad(tarea.prioridad)} ${tarea.prioridad.toUpperCase()}
                        </span>
                        ${fechaLimite ? `
                            <span class="task__date ${esVencida ? 'task__date--overdue' : ''}">
                                📅 ${fechaLimite.toLocaleDateString('es-ES')}
                            </span>
                        ` : ''}
                        ${esVencida ? '<span style="color: #e53e3e;">⚠️ VENCIDA</span>' : ''}
                    </div>
                    ${tarea.notas ? `<div style="margin-top: 0.5rem; font-style: italic; color: #666;">${this.escaparHTML(tarea.notas)}</div>` : ''}
                </div>
                
                <div class="task__actions">
                    <button class="task__action-button task__action-button--edit" 
                            onclick="app.editarTarea(${tarea.id})" title="Editar">
                        ✏️
                    </button>
                    <button class="task__action-button task__action-button--delete" 
                            onclick="app.eliminarTarea(${tarea.id})" title="Eliminar">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }

    obtenerIconoPrioridad(prioridad) {
        const iconos = { alta: '🔴', media: '🟡', baja: '🟢' };
        return iconos[prioridad] || '🟡';
    }

    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    }
}