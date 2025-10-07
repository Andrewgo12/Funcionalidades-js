/**
 * Manejador de almacenamiento local para TaskMaster
 */
class StorageHandler {
    constructor() {
        this.storageKey = 'taskmaster-tareas';
    }

    guardarTareas(tareas) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(tareas));
            return true;
        } catch (error) {
            console.error('Error guardando tareas:', error);
            return false;
        }
    }

    cargarTareas() {
        try {
            const tareasGuardadas = localStorage.getItem(this.storageKey);
            return tareasGuardadas ? JSON.parse(tareasGuardadas) : [];
        } catch (error) {
            console.error('Error cargando tareas:', error);
            return [];
        }
    }

    exportarTareas(tareas) {
        if (tareas.length === 0) {
            return false;
        }

        const datos = {
            tareas,
            fechaExportacion: new Date().toISOString(),
            totalTareas: tareas.length,
            version: '1.0'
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

        return true;
    }

    limpiarStorage() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Error limpiando storage:', error);
            return false;
        }
    }
}