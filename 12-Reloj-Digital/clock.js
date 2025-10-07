class DigitalClock {
    constructor() {
        this.is24Hour = true;
        this.showSeconds = true;
        this.isFullscreen = false;
        this.currentTheme = 'default';
        
        // Cronómetro
        this.stopwatchTime = 0;
        this.stopwatchInterval = null;
        this.stopwatchRunning = false;
        this.laps = [];
        
        // Temporizador
        this.timerTime = 0;
        this.timerInterval = null;
        this.timerRunning = false;
        
        // Alarmas
        this.alarms = JSON.parse(localStorage.getItem('digital-clock-alarms')) || [];
        
        this.init();
    }

    init() {
        this.updateClock();
        this.updateWorldClocks();
        this.renderAlarms();
        this.updateTimer();
        
        setInterval(() => this.updateClock(), 1000);
        setInterval(() => this.updateWorldClocks(), 1000);
        setInterval(() => this.checkAlarms(), 1000);
    }

    updateClock() {
        const now = new Date();
        const timeString = this.formatTime(now);
        const dateString = this.formatDate(now);
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        document.getElementById('digital-time').textContent = timeString;
        document.getElementById('date-display').textContent = dateString;
        document.getElementById('timezone-display').textContent = timezone;
    }

    formatTime(date) {
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        
        let timeString = '';
        
        if (this.is24Hour) {
            timeString = `${hours.toString().padStart(2, '0')}:${minutes}`;
        } else {
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            timeString = `${hours}:${minutes} ${ampm}`;
        }
        
        if (this.showSeconds) {
            timeString = this.is24Hour ? 
                `${timeString}:${seconds}` : 
                `${timeString.split(' ')[0]}:${seconds} ${timeString.split(' ')[1]}`;
        }
        
        return timeString;
    }

    formatDate(date) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return date.toLocaleDateString('es-ES', options);
    }

    toggleFormat() {
        this.is24Hour = !this.is24Hour;
        this.updateClock();
    }

    toggleSeconds() {
        this.showSeconds = !this.showSeconds;
        this.updateClock();
    }

    toggleFullscreen() {
        if (!this.isFullscreen) {
            document.documentElement.requestFullscreen();
            this.isFullscreen = true;
        } else {
            document.exitFullscreen();
            this.isFullscreen = false;
        }
    }

    speakTime() {
        if ('speechSynthesis' in window) {
            const now = new Date();
            const timeString = this.formatTime(now);
            const utterance = new SpeechSynthesisUtterance(`La hora actual es ${timeString}`);
            utterance.lang = 'es-ES';
            speechSynthesis.speak(utterance);
        }
    }

    // Cronómetro
    startStopwatch() {
        if (!this.stopwatchRunning) {
            this.stopwatchInterval = setInterval(() => {
                this.stopwatchTime += 10;
                this.updateStopwatchDisplay();
            }, 10);
            this.stopwatchRunning = true;
        }
    }

    pauseStopwatch() {
        if (this.stopwatchRunning) {
            clearInterval(this.stopwatchInterval);
            this.stopwatchRunning = false;
        }
    }

    resetStopwatch() {
        this.pauseStopwatch();
        this.stopwatchTime = 0;
        this.laps = [];
        this.updateStopwatchDisplay();
        document.getElementById('laps').innerHTML = '';
    }

    lapStopwatch() {
        if (this.stopwatchRunning) {
            this.laps.push(this.stopwatchTime);
            this.updateLapsDisplay();
        }
    }

    updateStopwatchDisplay() {
        const time = this.formatStopwatchTime(this.stopwatchTime);
        document.getElementById('stopwatch-display').textContent = time;
    }

    updateLapsDisplay() {
        const lapsContainer = document.getElementById('laps');
        lapsContainer.innerHTML = this.laps.map((lap, index) => 
            `<div style="padding: 5px; background: rgba(255,255,255,0.1); margin: 2px 0; border-radius: 5px;">
                Vuelta ${index + 1}: ${this.formatStopwatchTime(lap)}
            </div>`
        ).join('');
    }

    formatStopwatchTime(ms) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const centiseconds = Math.floor((ms % 1000) / 10);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${centiseconds.toString().padStart(2, '0')}`;
    }

    // Temporizador
    startTimer() {
        if (!this.timerRunning) {
            if (this.timerTime === 0) {
                const hours = parseInt(document.getElementById('timer-hours').value) || 0;
                const minutes = parseInt(document.getElementById('timer-minutes').value) || 0;
                const seconds = parseInt(document.getElementById('timer-seconds').value) || 0;
                this.timerTime = (hours * 3600 + minutes * 60 + seconds) * 1000;
            }
            
            if (this.timerTime > 0) {
                this.timerInterval = setInterval(() => {
                    this.timerTime -= 1000;
                    this.updateTimerDisplay();
                    
                    if (this.timerTime <= 0) {
                        this.timerFinished();
                    }
                }, 1000);
                this.timerRunning = true;
            }
        }
    }

    pauseTimer() {
        if (this.timerRunning) {
            clearInterval(this.timerInterval);
            this.timerRunning = false;
        }
    }

    resetTimer() {
        this.pauseTimer();
        this.timerTime = 0;
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        const time = this.formatTimerTime(this.timerTime);
        document.getElementById('timer-display').textContent = time;
    }

    updateTimer() {
        const hours = parseInt(document.getElementById('timer-hours').value) || 0;
        const minutes = parseInt(document.getElementById('timer-minutes').value) || 0;
        const seconds = parseInt(document.getElementById('timer-seconds').value) || 0;
        const totalMs = (hours * 3600 + minutes * 60 + seconds) * 1000;
        
        if (!this.timerRunning) {
            this.timerTime = totalMs;
            this.updateTimerDisplay();
        }
    }

    formatTimerTime(ms) {
        const hours = Math.floor(ms / 3600000);
        const minutes = Math.floor((ms % 3600000) / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        
        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    timerFinished() {
        this.pauseTimer();
        this.timerTime = 0;
        this.updateTimerDisplay();
        this.showNotification('⏰ ¡Tiempo terminado!');
        this.playAlarmSound();
    }

    // Relojes mundiales
    updateWorldClocks() {
        const timezones = [
            { city: 'Nueva York', timezone: 'America/New_York' },
            { city: 'Londres', timezone: 'Europe/London' },
            { city: 'Tokio', timezone: 'Asia/Tokyo' },
            { city: 'Sídney', timezone: 'Australia/Sydney' },
            { city: 'París', timezone: 'Europe/Paris' },
            { city: 'Los Ángeles', timezone: 'America/Los_Angeles' }
        ];

        const container = document.getElementById('world-clocks');
        container.innerHTML = timezones.map(tz => {
            const time = new Date().toLocaleTimeString('es-ES', {
                timeZone: tz.timezone,
                hour12: !this.is24Hour,
                hour: '2-digit',
                minute: '2-digit'
            });
            
            return `
                <div class="world-clock">
                    <div class="world-clock-city">${tz.city}</div>
                    <div class="world-clock-time">${time}</div>
                </div>
            `;
        }).join('');
    }

    // Alarmas
    addAlarm() {
        const timeInput = document.getElementById('alarm-time').value;
        const labelInput = document.getElementById('alarm-label').value;
        
        if (timeInput) {
            const alarm = {
                id: Date.now(),
                time: timeInput,
                label: labelInput || 'Alarma',
                enabled: true
            };
            
            this.alarms.push(alarm);
            this.saveAlarms();
            this.renderAlarms();
            
            document.getElementById('alarm-time').value = '';
            document.getElementById('alarm-label').value = '';
        }
    }

    removeAlarm(id) {
        this.alarms = this.alarms.filter(alarm => alarm.id !== id);
        this.saveAlarms();
        this.renderAlarms();
    }

    toggleAlarm(id) {
        const alarm = this.alarms.find(a => a.id === id);
        if (alarm) {
            alarm.enabled = !alarm.enabled;
            this.saveAlarms();
            this.renderAlarms();
        }
    }

    renderAlarms() {
        const container = document.getElementById('alarms-list');
        container.innerHTML = this.alarms.map(alarm => `
            <div class="alarm-item">
                <div>
                    <div class="alarm-time" style="color: ${alarm.enabled ? '#00ff88' : '#666'}">
                        ${alarm.time} - ${alarm.label}
                    </div>
                </div>
                <div class="alarm-controls">
                    <button class="btn btn-small" onclick="clock.toggleAlarm(${alarm.id})">
                        ${alarm.enabled ? '🔔' : '🔕'}
                    </button>
                    <button class="btn btn-small" onclick="clock.removeAlarm(${alarm.id})">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    }

    checkAlarms() {
        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 5);
        
        this.alarms.forEach(alarm => {
            if (alarm.enabled && alarm.time === currentTime) {
                this.showNotification(`⏰ ${alarm.label}`);
                this.playAlarmSound();
                alarm.enabled = false; // Desactivar después de sonar
                this.saveAlarms();
                this.renderAlarms();
            }
        });
    }

    saveAlarms() {
        localStorage.setItem('digital-clock-alarms', JSON.stringify(this.alarms));
    }

    // Temas
    changeTheme(theme) {
        this.currentTheme = theme;
        
        const themes = {
            default: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            sunset: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
            ocean: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            forest: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
            night: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)'
        };
        
        document.body.style.background = themes[theme];
        
        document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.theme-${theme}`).classList.add('active');
    }

    // Utilidades
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    playAlarmSound() {
        // Crear un sonido de alarma simple usando Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
        
        // Repetir 3 veces
        setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.frequency.setValueAtTime(1000, audioContext.currentTime);
            gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
            osc2.start();
            osc2.stop(audioContext.currentTime + 0.5);
        }, 600);
    }
}