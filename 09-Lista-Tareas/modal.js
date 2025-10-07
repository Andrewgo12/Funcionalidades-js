/**
 * Manejador de modales para TaskMaster
 */
class ModalHandler {
    constructor() {
        this.modal = document.getElementById('modal-editar');
        this.form = document.getElementById('form-editar');
        this.configurarEventos();
    }

    configurarEventos() {
        // Cerrar modal
        const cerrarBtn = this.modal.querySelector('.modal__close');
        const cancelarBtn = this.modal.querySelector('.modal__button--secondary');
        
        cerrarBtn.addEventListener('click', () => this.cerrar());
        cancelarBtn.addEventListener('click', () => this.cerrar());

        // Cerrar al hacer clic fuera
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.cerrar();
            }
        });

        // Cerrar con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('modal--visible')) {
                this.cerrar();
            }
        });
    }

    abrir(tarea = null) {
        if (tarea) {
            this.llenarFormulario(tarea);
        } else {
            this.limpiarFormulario();
        }
        
        this.modal.style.display = 'block';
        setTimeout(() => {
            this.modal.classList.add('modal--visible');
        }, 10);

        // Enfocar primer input
        const primerInput = this.form.querySelector('input, textarea, select');
        if (primerInput) {
            primerInput.focus();
        }
    }

    cerrar() {
        this.modal.classList.remove('modal--visible');
        setTimeout(() => {
            this.modal.style.display = 'none';
            this.limpiarFormulario();
        }, 300);
    }

    llenarFormulario(tarea) {
        document.getElementById('editar-texto').value = tarea.texto;
        document.getElementById('editar-prioridad').value = tarea.prioridad;
        document.getElementById('editar-fecha').value = tarea.fechaLimite || '';
        document.getElementById('editar-notas').value = tarea.notas || '';
    }

    limpiarFormulario() {
        this.form.reset();
    }

    obtenerDatos() {
        return {
            texto: document.getElementById('editar-texto').value.trim(),
            prioridad: document.getElementById('editar-prioridad').value,
            fechaLimite: document.getElementById('editar-fecha').value || null,
            notas: document.getElementById('editar-notas').value.trim()
        };
    }

    validarFormulario() {
        const datos = this.obtenerDatos();
        
        if (!datos.texto) {
            return {
                valido: false,
                error: 'El texto de la tarea es requerido'
            };
        }

        if (datos.texto.length > 100) {
            return {
                valido: false,
                error: 'El texto no puede exceder 100 caracteres'
            };
        }

        return { valido: true, datos };
    }
}