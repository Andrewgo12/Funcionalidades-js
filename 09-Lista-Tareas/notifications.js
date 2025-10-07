/**
 * Sistema de notificaciones para TaskMaster
 */
class NotificationHandler {
    constructor() {
        this.container = this.crearContainer();
    }

    crearContainer() {
        const container = document.createElement('div');
        container.id = 'notifications-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1001;
            pointer-events: none;
        `;
        document.body.appendChild(container);
        return container;
    }

    mostrar(mensaje, tipo = 'info', duracion = 3000) {
        const notificacion = this.crearNotificacion(mensaje, tipo);
        this.container.appendChild(notificacion);

        // Animación de entrada
        setTimeout(() => {
            notificacion.classList.add('notification--visible');
        }, 10);

        // Auto-eliminar
        setTimeout(() => {
            this.eliminar(notificacion);
        }, duracion);

        return notificacion;
    }

    crearNotificacion(mensaje, tipo) {
        const notificacion = document.createElement('div');
        notificacion.className = `notification notification--${tipo}`;
        notificacion.style.cssText = `
            background: ${this.obtenerColor(tipo)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            margin-bottom: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            font-weight: bold;
            pointer-events: auto;
            transform: translateX(100%);
            opacity: 0;
            transition: all 0.3s ease;
            cursor: pointer;
        `;
        
        notificacion.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span>${this.obtenerIcono(tipo)}</span>
                <span>${mensaje}</span>
                <button style="background: none; border: none; color: white; font-size: 1.2em; cursor: pointer; margin-left: auto;" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        // Hacer clic para cerrar
        notificacion.addEventListener('click', () => {
            this.eliminar(notificacion);
        });

        return notificacion;
    }

    eliminar(notificacion) {
        notificacion.style.transform = 'translateX(100%)';
        notificacion.style.opacity = '0';
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 300);
    }

    obtenerColor(tipo) {
        const colores = {
            success: '#48bb78',
            error: '#e53e3e',
            warning: '#d69e2e',
            info: '#3182ce'
        };
        return colores[tipo] || colores.info;
    }

    obtenerIcono(tipo) {
        const iconos = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return iconos[tipo] || iconos.info;
    }

    // Métodos de conveniencia
    exito(mensaje, duracion) {
        return this.mostrar(mensaje, 'success', duracion);
    }

    error(mensaje, duracion) {
        return this.mostrar(mensaje, 'error', duracion);
    }

    advertencia(mensaje, duracion) {
        return this.mostrar(mensaje, 'warning', duracion);
    }

    info(mensaje, duracion) {
        return this.mostrar(mensaje, 'info', duracion);
    }
}

// Agregar estilos CSS
const style = document.createElement('style');
style.textContent = `
    .notification--visible {
        transform: translateX(0) !important;
        opacity: 1 !important;
    }
`;
document.head.appendChild(style);