// Inicializar reloj
const clock = new DigitalClock();

// Funciones globales
function toggleFormat() { 
    clock.toggleFormat(); 
}

function toggleSeconds() { 
    clock.toggleSeconds(); 
}

function toggleFullscreen() { 
    clock.toggleFullscreen(); 
}

function speakTime() { 
    clock.speakTime(); 
}

function startStopwatch() { 
    clock.startStopwatch(); 
}

function pauseStopwatch() { 
    clock.pauseStopwatch(); 
}

function resetStopwatch() { 
    clock.resetStopwatch(); 
}

function lapStopwatch() { 
    clock.lapStopwatch(); 
}

function startTimer() { 
    clock.startTimer(); 
}

function pauseTimer() { 
    clock.pauseTimer(); 
}

function resetTimer() { 
    clock.resetTimer(); 
}

function addAlarm() { 
    clock.addAlarm(); 
}

function changeTheme(theme) { 
    clock.changeTheme(theme); 
}

// Event listeners para inputs del timer
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('timer-hours').addEventListener('input', () => clock.updateTimer());
    document.getElementById('timer-minutes').addEventListener('input', () => clock.updateTimer());
    document.getElementById('timer-seconds').addEventListener('input', () => clock.updateTimer());
});