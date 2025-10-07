// Instancia global
const passwordGen = new PasswordGenerator();

// Funciones globales
function toggleCheckbox(id) {
    const checkbox = document.getElementById(id);
    checkbox.checked = !checkbox.checked;
    passwordGen.updateCheckboxStyles();
    passwordGen.updateStrengthMeter();
}

function generatePassword() {
    const password = passwordGen.generatePassword();
    if (password) {
        passwordGen.displayPassword(password);
        passwordGen.addToHistory(password);
        passwordGen.showNotification('Contraseña generada exitosamente');
    }
}

function generateMultiple() {
    const passwords = [];
    for (let i = 0; i < 5; i++) {
        const password = passwordGen.generatePassword();
        if (password) passwords.push(password);
    }
    
    if (passwords.length > 0) {
        passwords.forEach(password => passwordGen.addToHistory(password));
        passwordGen.showNotification(`${passwords.length} contraseñas generadas`);
    }
}

function copyPassword() {
    const password = document.getElementById('password-display').textContent;
    copyToClipboard(password);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        passwordGen.showNotification('Contraseña copiada al portapapeles');
    }).catch(() => {
        // Fallback para navegadores antiguos
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        passwordGen.showNotification('Contraseña copiada al portapapeles');
    });
}

function clearHistory() {
    passwordGen.clearHistory();
}