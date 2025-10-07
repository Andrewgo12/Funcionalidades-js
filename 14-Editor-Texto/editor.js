class TextEditor {
    constructor() {
        this.files = [];
        this.activeFileIndex = -1;
        this.isWysiwygMode = false;
        this.searchVisible = false;
        this.undoStack = [];
        this.redoStack = [];
        this.maxUndoSteps = 50;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createNewFile();
        this.updateUI();
    }

    setupEventListeners() {
        // Toolbar buttons
        document.getElementById('new-file').addEventListener('click', () => this.createNewFile());
        document.getElementById('open-file').addEventListener('click', () => this.openFile());
        document.getElementById('save-file').addEventListener('click', () => this.saveFile());
        document.getElementById('save-as').addEventListener('click', () => this.saveAsFile());
        
        // Format buttons
        document.getElementById('bold').addEventListener('click', () => this.formatText('bold'));
        document.getElementById('italic').addEventListener('click', () => this.formatText('italic'));
        document.getElementById('underline').addEventListener('click', () => this.formatText('underline'));
        document.getElementById('align-left').addEventListener('click', () => this.formatText('justifyLeft'));
        document.getElementById('align-center').addEventListener('click', () => this.formatText('justifyCenter'));
        document.getElementById('align-right').addEventListener('click', () => this.formatText('justifyRight'));
        
        // Font controls
        document.getElementById('font-family').addEventListener('change', (e) => {
            this.formatText('fontName', e.target.value);
        });
        
        document.getElementById('font-size').addEventListener('change', (e) => {
            this.formatText('fontSize', e.target.value);
        });
        
        // Mode toggle
        document.getElementById('toggle-mode').addEventListener('click', () => this.toggleMode());
        
        // Search and replace
        document.getElementById('find-replace').addEventListener('click', () => this.toggleSearch());
        
        // Undo/Redo
        document.getElementById('undo').addEventListener('click', () => this.undo());
        document.getElementById('redo').addEventListener('click', () => this.redo());
        
        // Export
        document.getElementById('export-pdf').addEventListener('click', () => this.exportToPDF());
        document.getElementById('export-html').addEventListener('click', () => this.exportToHTML());
        
        // File input
        document.getElementById('file-input').addEventListener('change', (e) => this.handleFileLoad(e));
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Auto-save
        setInterval(() => this.autoSave(), 30000); // Auto-save every 30 seconds
    }

    createNewFile() {
        const file = {
            id: Date.now(),
            name: `Untitled-${this.files.length + 1}.txt`,
            content: '',
            saved: true,
            path: null
        };
        
        this.files.push(file);
        this.activeFileIndex = this.files.length - 1;
        this.updateUI();
        this.focusEditor();
    }

    openFile() {
        document.getElementById('file-input').click();
    }

    handleFileLoad(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const newFile = {
                id: Date.now(),
                name: file.name,
                content: e.target.result,
                saved: true,
                path: null
            };
            
            this.files.push(newFile);
            this.activeFileIndex = this.files.length - 1;
            this.updateUI();
            this.showNotification(`Archivo "${file.name}" cargado correctamente`);
        };
        
        reader.readAsText(file);
    }

    saveFile() {
        if (this.activeFileIndex === -1) return;
        
        const file = this.files[this.activeFileIndex];
        const content = this.getCurrentContent();
        
        // Simulate save (in a real app, this would save to server/local storage)
        file.content = content;
        file.saved = true;
        
        this.updateUI();
        this.showNotification(`Archivo "${file.name}" guardado`);
    }

    saveAsFile() {
        if (this.activeFileIndex === -1) return;
        
        const content = this.getCurrentContent();
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = this.files[this.activeFileIndex].name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Archivo descargado');
    }

    getCurrentContent() {
        const editor = this.isWysiwygMode ? 
            document.getElementById('wysiwyg-editor') : 
            document.getElementById('text-editor');
        
        return this.isWysiwygMode ? editor.innerHTML : editor.value;
    }

    setCurrentContent(content) {
        const editor = this.isWysiwygMode ? 
            document.getElementById('wysiwyg-editor') : 
            document.getElementById('text-editor');
        
        if (this.isWysiwygMode) {
            editor.innerHTML = content;
        } else {
            editor.value = content;
        }
    }

    toggleMode() {
        this.isWysiwygMode = !this.isWysiwygMode;
        
        const textEditor = document.getElementById('text-editor');
        const wysiwygEditor = document.getElementById('wysiwyg-editor');
        const formatButtons = document.querySelectorAll('.format-btn');
        const modeBtn = document.getElementById('toggle-mode');
        
        if (this.isWysiwygMode) {
            // Switch to WYSIWYG
            const content = textEditor.value;
            wysiwygEditor.innerHTML = content.replace(/\n/g, '<br>');
            textEditor.style.display = 'none';
            wysiwygEditor.style.display = 'block';
            formatButtons.forEach(btn => btn.disabled = false);
            modeBtn.textContent = '📝 Texto Plano';
        } else {
            // Switch to plain text
            const content = wysiwygEditor.innerHTML;
            textEditor.value = content.replace(/<br>/g, '\n').replace(/<[^>]*>/g, '');
            textEditor.style.display = 'block';
            wysiwygEditor.style.display = 'none';
            formatButtons.forEach(btn => btn.disabled = true);
            modeBtn.textContent = '🎨 WYSIWYG';
        }
        
        this.focusEditor();
    }

    formatText(command, value = null) {
        if (!this.isWysiwygMode) return;
        
        document.execCommand(command, false, value);
        this.focusEditor();
        this.saveToUndoStack();
    }

    focusEditor() {
        const editor = this.isWysiwygMode ? 
            document.getElementById('wysiwyg-editor') : 
            document.getElementById('text-editor');
        editor.focus();
    }

    toggleSearch() {
        const searchPanel = document.getElementById('search-replace');
        this.searchVisible = !this.searchVisible;
        
        if (this.searchVisible) {
            searchPanel.classList.add('show');
            document.getElementById('search-input').focus();
        } else {
            searchPanel.classList.remove('show');
        }
    }

    findText() {
        const searchTerm = document.getElementById('search-input').value;
        if (!searchTerm) return;
        
        const editor = this.isWysiwygMode ? 
            document.getElementById('wysiwyg-editor') : 
            document.getElementById('text-editor');
        
        if (this.isWysiwygMode) {
            const selection = window.getSelection();
            const range = document.createRange();
            
            if (window.find && window.find(searchTerm)) {
                // Text found and highlighted
            } else {
                this.showNotification('Texto no encontrado', 'warning');
            }
        } else {
            const content = editor.value;
            const index = content.toLowerCase().indexOf(searchTerm.toLowerCase());
            
            if (index !== -1) {
                editor.setSelectionRange(index, index + searchTerm.length);
                editor.focus();
            } else {
                this.showNotification('Texto no encontrado', 'warning');
            }
        }
    }

    replaceText() {
        const searchTerm = document.getElementById('search-input').value;
        const replaceTerm = document.getElementById('replace-input').value;
        
        if (!searchTerm) return;
        
        const editor = this.isWysiwygMode ? 
            document.getElementById('wysiwyg-editor') : 
            document.getElementById('text-editor');
        
        if (this.isWysiwygMode) {
            const content = editor.innerHTML;
            const newContent = content.replace(new RegExp(searchTerm, 'gi'), replaceTerm);
            editor.innerHTML = newContent;
        } else {
            const content = editor.value;
            const newContent = content.replace(new RegExp(searchTerm, 'gi'), replaceTerm);
            editor.value = newContent;
        }
        
        this.saveToUndoStack();
        this.showNotification('Texto reemplazado');
    }

    saveToUndoStack() {
        const content = this.getCurrentContent();
        this.undoStack.push(content);
        
        if (this.undoStack.length > this.maxUndoSteps) {
            this.undoStack.shift();
        }
        
        this.redoStack = []; // Clear redo stack when new action is performed
    }

    undo() {
        if (this.undoStack.length === 0) return;
        
        const currentContent = this.getCurrentContent();
        this.redoStack.push(currentContent);
        
        const previousContent = this.undoStack.pop();
        this.setCurrentContent(previousContent);
    }

    redo() {
        if (this.redoStack.length === 0) return;
        
        const currentContent = this.getCurrentContent();
        this.undoStack.push(currentContent);
        
        const nextContent = this.redoStack.pop();
        this.setCurrentContent(nextContent);
    }

    exportToPDF() {
        // Simple PDF export using print functionality
        const content = this.getCurrentContent();
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Documento</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        @media print { body { margin: 0; } }
                    </style>
                </head>
                <body>
                    ${this.isWysiwygMode ? content : content.replace(/\n/g, '<br>')}
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.print();
    }

    exportToHTML() {
        const content = this.getCurrentContent();
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Documento Exportado</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
    </style>
</head>
<body>
    ${this.isWysiwygMode ? content : content.replace(/\n/g, '<br>')}
</body>
</html>`;
        
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'documento.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Documento exportado como HTML');
    }

    handleKeyboardShortcuts(event) {
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'n':
                    event.preventDefault();
                    this.createNewFile();
                    break;
                case 'o':
                    event.preventDefault();
                    this.openFile();
                    break;
                case 's':
                    event.preventDefault();
                    if (event.shiftKey) {
                        this.saveAsFile();
                    } else {
                        this.saveFile();
                    }
                    break;
                case 'f':
                    event.preventDefault();
                    this.toggleSearch();
                    break;
                case 'z':
                    event.preventDefault();
                    if (event.shiftKey) {
                        this.redo();
                    } else {
                        this.undo();
                    }
                    break;
                case 'b':
                    if (this.isWysiwygMode) {
                        event.preventDefault();
                        this.formatText('bold');
                    }
                    break;
                case 'i':
                    if (this.isWysiwygMode) {
                        event.preventDefault();
                        this.formatText('italic');
                    }
                    break;
                case 'u':
                    if (this.isWysiwygMode) {
                        event.preventDefault();
                        this.formatText('underline');
                    }
                    break;
            }
        }
    }

    updateUI() {
        this.updateTabs();
        this.updateContent();
        this.updateStatusBar();
        this.updateFileList();
    }

    updateTabs() {
        const tabsContainer = document.getElementById('editor-tabs');
        tabsContainer.innerHTML = '';
        
        this.files.forEach((file, index) => {
            const tab = document.createElement('div');
            tab.className = `editor-tab ${index === this.activeFileIndex ? 'active' : ''}`;
            tab.innerHTML = `
                <span>${file.name}${file.saved ? '' : '*'}</span>
                <button class="close-btn" onclick="editor.closeFile(${index})">×</button>
            `;
            tab.addEventListener('click', (e) => {
                if (!e.target.classList.contains('close-btn')) {
                    this.switchToFile(index);
                }
            });
            tabsContainer.appendChild(tab);
        });
    }

    updateContent() {
        if (this.activeFileIndex === -1) return;
        
        const file = this.files[this.activeFileIndex];
        this.setCurrentContent(file.content);
    }

    updateStatusBar() {
        if (this.activeFileIndex === -1) return;
        
        const content = this.getCurrentContent();
        const plainText = content.replace(/<[^>]*>/g, '');
        
        document.getElementById('word-count').textContent = plainText.split(/\s+/).filter(word => word.length > 0).length;
        document.getElementById('char-count').textContent = plainText.length;
        
        // Update cursor position for plain text mode
        if (!this.isWysiwygMode) {
            const editor = document.getElementById('text-editor');
            const cursorPos = editor.selectionStart;
            const textBeforeCursor = editor.value.substring(0, cursorPos);
            const line = textBeforeCursor.split('\n').length;
            const column = textBeforeCursor.split('\n').pop().length + 1;
            
            document.getElementById('cursor-position').textContent = `Línea ${line}, Columna ${column}`;
        }
    }

    updateFileList() {
        const fileList = document.getElementById('file-list');
        fileList.innerHTML = '';
        
        this.files.forEach((file, index) => {
            const li = document.createElement('li');
            li.className = `file-item ${index === this.activeFileIndex ? 'active' : ''}`;
            li.innerHTML = `
                <span>📄</span>
                <span>${file.name}${file.saved ? '' : '*'}</span>
            `;
            li.addEventListener('click', () => this.switchToFile(index));
            fileList.appendChild(li);
        });
    }

    switchToFile(index) {
        if (index < 0 || index >= this.files.length) return;
        
        // Save current file content
        if (this.activeFileIndex !== -1) {
            this.files[this.activeFileIndex].content = this.getCurrentContent();
            this.files[this.activeFileIndex].saved = false;
        }
        
        this.activeFileIndex = index;
        this.updateUI();
        this.focusEditor();
    }

    closeFile(index) {
        if (index < 0 || index >= this.files.length) return;
        
        const file = this.files[index];
        if (!file.saved) {
            if (!confirm(`El archivo "${file.name}" tiene cambios sin guardar. ¿Cerrar de todos modos?`)) {
                return;
            }
        }
        
        this.files.splice(index, 1);
        
        if (this.activeFileIndex === index) {
            this.activeFileIndex = Math.min(this.activeFileIndex, this.files.length - 1);
        } else if (this.activeFileIndex > index) {
            this.activeFileIndex--;
        }
        
        if (this.files.length === 0) {
            this.createNewFile();
        }
        
        this.updateUI();
    }

    autoSave() {
        if (this.activeFileIndex !== -1) {
            this.files[this.activeFileIndex].content = this.getCurrentContent();
            // In a real app, this would save to local storage or server
            console.log('Auto-saved');
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}