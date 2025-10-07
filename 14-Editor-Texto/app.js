// Inicializar editor cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const editor = new TextEditor();
    
    // Hacer la instancia del editor accesible globalmente
    window.editor = editor;
    
    // Setup search functionality
    document.getElementById('find-btn').addEventListener('click', () => editor.findText());
    document.getElementById('replace-btn').addEventListener('click', () => editor.replaceText());
    document.getElementById('close-search').addEventListener('click', () => editor.toggleSearch());
    
    // Setup editor content change listeners
    const textEditor = document.getElementById('text-editor');
    const wysiwygEditor = document.getElementById('wysiwyg-editor');
    
    textEditor.addEventListener('input', () => {
        editor.updateStatusBar();
        if (editor.activeFileIndex !== -1) {
            editor.files[editor.activeFileIndex].saved = false;
            editor.updateTabs();
        }
    });
    
    textEditor.addEventListener('keyup', () => editor.updateStatusBar());
    textEditor.addEventListener('click', () => editor.updateStatusBar());
    
    wysiwygEditor.addEventListener('input', () => {
        editor.updateStatusBar();
        if (editor.activeFileIndex !== -1) {
            editor.files[editor.activeFileIndex].saved = false;
            editor.updateTabs();
        }
    });
    
    // Prevent default drag and drop behavior and add file drop support
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const files = Array.from(e.dataTransfer.files);
        files.forEach(file => {
            if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const newFile = {
                        id: Date.now() + Math.random(),
                        name: file.name,
                        content: event.target.result,
                        saved: true,
                        path: null
                    };
                    
                    editor.files.push(newFile);
                    editor.activeFileIndex = editor.files.length - 1;
                    editor.updateUI();
                    editor.showNotification(`Archivo "${file.name}" cargado correctamente`);
                };
                reader.readAsText(file);
            }
        });
    });
    
    // Add window beforeunload handler to warn about unsaved changes
    window.addEventListener('beforeunload', (e) => {
        const hasUnsavedChanges = editor.files.some(file => !file.saved);
        if (hasUnsavedChanges) {
            e.preventDefault();
            e.returnValue = 'Tienes cambios sin guardar. ¿Estás seguro de que quieres salir?';
            return e.returnValue;
        }
    });
    
    // Show keyboard shortcuts in console
    console.log('📝 Editor de Texto - Atajos de teclado:');
    console.log('Ctrl+N: Nuevo archivo');
    console.log('Ctrl+O: Abrir archivo');
    console.log('Ctrl+S: Guardar archivo');
    console.log('Ctrl+Shift+S: Guardar como');
    console.log('Ctrl+F: Buscar y reemplazar');
    console.log('Ctrl+Z: Deshacer');
    console.log('Ctrl+Shift+Z: Rehacer');
    console.log('Ctrl+B: Negrita (modo WYSIWYG)');
    console.log('Ctrl+I: Cursiva (modo WYSIWYG)');
    console.log('Ctrl+U: Subrayado (modo WYSIWYG)');
});