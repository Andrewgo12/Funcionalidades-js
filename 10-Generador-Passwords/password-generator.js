class PasswordGenerator {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('password-history')) || [];
        this.initializeEventListeners();
        this.updateLengthDisplay();
        this.updateCheckboxStyles();
        this.updateHistory();
    }

    initializeEventListeners() {
        document.getElementById('length').addEventListener('input', () => {
            this.updateLengthDisplay();
            this.updateStrengthMeter();
        });

        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateCheckboxStyles();
                this.updateStrengthMeter();
            });
        });

        document.getElementById('custom-chars').addEventListener('input', () => {
            this.updateStrengthMeter();
        });
    }

    updateLengthDisplay() {
        const length = document.getElementById('length').value;
        document.getElementById('length-value').textContent = length;
    }

    updateCheckboxStyles() {
        document.querySelectorAll('.checkbox-item').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            if (checkbox.checked) {
                item.classList.add('checked');
            } else {
                item.classList.remove('checked');
            }
        });
    }

    getCharacterSets() {
        const sets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };

        const similar = '0O1lI';
        const ambiguous = '{}[]()';

        let charset = '';

        if (document.getElementById('uppercase').checked) {
            charset += sets.uppercase;
        }
        if (document.getElementById('lowercase').checked) {
            charset += sets.lowercase;
        }
        if (document.getElementById('numbers').checked) {
            charset += sets.numbers;
        }
        if (document.getElementById('symbols').checked) {
            charset += sets.symbols;
        }

        // Agregar caracteres personalizados
        const customChars = document.getElementById('custom-chars').value;
        if (customChars) {
            charset += customChars;
        }

        // Excluir caracteres similares
        if (document.getElementById('exclude-similar').checked) {
            charset = charset.split('').filter(char => !similar.includes(char)).join('');
        }

        // Excluir caracteres ambiguos
        if (document.getElementById('exclude-ambiguous').checked) {
            charset = charset.split('').filter(char => !ambiguous.includes(char)).join('');
        }

        // Excluir caracteres específicos
        const excludeChars = document.getElementById('exclude-chars').value;
        if (excludeChars) {
            charset = charset.split('').filter(char => !excludeChars.includes(char)).join('');
        }

        return charset;
    }

    generatePassword() {
        const length = parseInt(document.getElementById('length').value);
        const charset = this.getCharacterSets();

        if (!charset) {
            this.showNotification('Debes seleccionar al menos un tipo de carácter', 'error');
            return '';
        }

        let password = '';
        const array = new Uint8Array(length);
        crypto.getRandomValues(array);

        for (let i = 0; i < length; i++) {
            password += charset[array[i] % charset.length];
        }

        return password;
    }

    calculateStrength(password) {
        if (!password) return { score: 0, text: 'Muy débil', class: 'strength-weak' };

        let score = 0;
        const length = password.length;

        // Puntuación por longitud
        if (length >= 8) score += 1;
        if (length >= 12) score += 1;
        if (length >= 16) score += 1;

        // Puntuación por variedad de caracteres
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[0-9]/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;

        // Puntuación adicional por longitud extrema
        if (length >= 20) score += 1;

        const levels = [
            { min: 0, max: 2, text: 'Muy débil', class: 'strength-weak' },
            { min: 3, max: 4, text: 'Débil', class: 'strength-weak' },
            { min: 5, max: 6, text: 'Media', class: 'strength-fair' },
            { min: 7, max: 7, text: 'Fuerte', class: 'strength-good' },
            { min: 8, max: 10, text: 'Muy fuerte', class: 'strength-strong' }
        ];

        const level = levels.find(l => score >= l.min && score <= l.max) || levels[0];
        return { score, text: level.text, class: level.class };
    }

    updateStrengthMeter() {
        const testPassword = this.generatePassword();
        const strength = this.calculateStrength(testPassword);
        
        document.getElementById('strength-text').textContent = strength.text;
        const fill = document.getElementById('strength-fill');
        fill.className = `strength-fill ${strength.class}`;
        fill.style.width = `${(strength.score / 8) * 100}%`;
    }

    displayPassword(password) {
        const display = document.getElementById('password-display');
        const copyBtn = document.getElementById('copy-btn');
        
        display.textContent = password;
        copyBtn.style.display = password ? 'block' : 'none';
    }

    addToHistory(password) {
        const timestamp = new Date().toLocaleString();
        this.history.unshift({ password, timestamp });
        
        // Mantener solo las últimas 20 contraseñas
        if (this.history.length > 20) {
            this.history = this.history.slice(0, 20);
        }
        
        localStorage.setItem('password-history', JSON.stringify(this.history));
        this.updateHistory();
    }

    updateHistory() {
        const historySection = document.getElementById('history-section');
        const historyContainer = document.getElementById('password-history');
        
        if (this.history.length === 0) {
            historySection.style.display = 'none';
            return;
        }
        
        historySection.style.display = 'block';
        historyContainer.innerHTML = this.history.map((item, index) => `
            <div class="history-item">
                <div class="history-password">${item.password}</div>
                <div class="history-actions">
                    <button class="btn-small btn-copy" onclick="copyToClipboard('${item.password}')">
                        📋
                    </button>
                    <button class="btn-small btn-delete" onclick="passwordGen.removeFromHistory(${index})">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    }

    removeFromHistory(index) {
        this.history.splice(index, 1);
        localStorage.setItem('password-history', JSON.stringify(this.history));
        this.updateHistory();
    }

    clearHistory() {
        if (confirm('¿Estás seguro de limpiar todo el historial?')) {
            this.history = [];
            localStorage.removeItem('password-history');
            this.updateHistory();
            this.showNotification('Historial limpiado', 'success');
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