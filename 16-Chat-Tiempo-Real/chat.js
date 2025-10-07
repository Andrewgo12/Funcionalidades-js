class ChatRoom {
    constructor() {
        this.currentUser = null;
        this.currentRoom = 'general';
        this.messages = {};
        this.users = {};
        this.rooms = {
            general: { name: 'General', users: [] },
            random: { name: 'Random', users: [] },
            tech: { name: 'Tecnología', users: [] }
        };
        this.typingUsers = new Set();
        this.typingTimeout = null;
        this.settings = {
            soundNotifications: true,
            desktopNotifications: false,
            theme: 'light',
            fontSize: 'medium'
        };
        
        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.simulateOnlineUsers();
        
        // Initialize messages for each room
        Object.keys(this.rooms).forEach(room => {
            this.messages[room] = [];
        });
    }

    setupEventListeners() {
        // Login
        document.getElementById('join-chat-btn').addEventListener('click', () => this.joinChat());
        document.getElementById('username-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinChat();
        });
        
        // Avatar selection
        document.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', (e) => this.selectAvatar(e.target.dataset.avatar));
        });
        
        // Message input
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        
        document.getElementById('message-input').addEventListener('input', () => this.handleTyping());
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        
        // Room switching
        document.querySelectorAll('.room-item').forEach(room => {
            room.addEventListener('click', (e) => {
                const roomId = e.currentTarget.dataset.room;
                this.switchRoom(roomId);
            });
        });
        
        // Controls
        document.getElementById('emoji-btn').addEventListener('click', () => this.toggleEmojiPicker());
        document.getElementById('file-btn').addEventListener('click', () => this.selectFile());
        document.getElementById('file-input').addEventListener('change', (e) => this.handleFileUpload(e));
        document.getElementById('settings-btn').addEventListener('click', () => this.openSettings());
        document.getElementById('users-btn').addEventListener('click', () => this.toggleSidebar());
        
        // Settings
        document.getElementById('sound-notifications').addEventListener('change', (e) => {
            this.settings.soundNotifications = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('desktop-notifications').addEventListener('change', (e) => {
            this.settings.desktopNotifications = e.target.checked;
            this.saveSettings();
            if (e.target.checked) {
                this.requestNotificationPermission();
            }
        });
        
        document.getElementById('theme-select').addEventListener('change', (e) => {
            this.settings.theme = e.target.value;
            this.applyTheme();
            this.saveSettings();
        });
        
        document.getElementById('font-size-select').addEventListener('change', (e) => {
            this.settings.fontSize = e.target.value;
            this.applyFontSize();
            this.saveSettings();
        });
        
        // Emoji picker
        document.querySelectorAll('.emoji-grid span').forEach(emoji => {
            emoji.addEventListener('click', (e) => this.insertEmoji(e.target.textContent));
        });
        
        // Close emoji picker when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#emoji-picker') && !e.target.closest('#emoji-btn')) {
                document.getElementById('emoji-picker').style.display = 'none';
            }
        });
    }

    joinChat() {
        const username = document.getElementById('username-input').value.trim();
        const selectedAvatar = document.querySelector('.avatar-option.active').dataset.avatar;
        
        if (!username) {
            alert('Por favor ingresa un nombre de usuario');
            return;
        }
        
        this.currentUser = {
            id: Date.now(),
            name: username,
            avatar: selectedAvatar,
            joinTime: new Date()
        };
        
        // Add user to current room
        this.rooms[this.currentRoom].users.push(this.currentUser);
        this.users[this.currentUser.id] = this.currentUser;
        
        // Close login modal
        document.getElementById('login-modal').classList.remove('show');
        
        // Enable chat
        document.getElementById('message-input').disabled = false;
        document.getElementById('send-btn').disabled = false;
        
        // Update UI
        this.updateConnectionStatus(true);
        this.updateUsersList();
        this.updateRoomCounts();
        
        // Add welcome message
        this.addSystemMessage(`${username} se ha unido al chat`);
        
        // Clear welcome message
        document.getElementById('messages-container').innerHTML = '';
        
        this.showNotification('¡Te has unido al chat exitosamente!');
    }

    selectAvatar(avatar) {
        document.querySelectorAll('.avatar-option').forEach(option => {
            option.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    sendMessage() {
        const input = document.getElementById('message-input');
        const text = input.value.trim();
        
        if (!text || !this.currentUser) return;
        
        const message = {
            id: Date.now(),
            user: this.currentUser,
            text: text,
            timestamp: new Date(),
            room: this.currentRoom
        };
        
        this.messages[this.currentRoom].push(message);
        this.displayMessage(message);
        
        input.value = '';
        this.scrollToBottom();
        
        // Simulate other users receiving the message
        this.simulateMessageResponse();
        
        // Play sound
        if (this.settings.soundNotifications) {
            this.playNotificationSound();
        }
    }

    displayMessage(message) {
        const container = document.getElementById('messages-container');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${message.user.id === this.currentUser?.id ? 'own' : ''}`;
        
        messageEl.innerHTML = `
            <div class="message-avatar">${message.user.avatar}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${message.user.name}</span>
                    <span class="message-time">${this.formatTime(message.timestamp)}</span>
                </div>
                <div class="message-text">${this.formatMessageText(message.text)}</div>
            </div>
        `;
        
        container.appendChild(messageEl);
        this.scrollToBottom();
    }

    formatMessageText(text) {
        // Convert URLs to links
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        text = text.replace(urlRegex, '<a href="$1" target="_blank">$1</a>');
        
        // Convert line breaks
        text = text.replace(/\n/g, '<br>');
        
        return text;
    }

    formatTime(date) {
        return date.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    addSystemMessage(text) {
        const container = document.getElementById('messages-container');
        const messageEl = document.createElement('div');
        messageEl.className = 'system-message';
        messageEl.textContent = text;
        container.appendChild(messageEl);
        this.scrollToBottom();
    }

    switchRoom(roomId) {
        if (roomId === this.currentRoom) return;
        
        // Remove user from current room
        const currentRoomUsers = this.rooms[this.currentRoom].users;
        const userIndex = currentRoomUsers.findIndex(u => u.id === this.currentUser?.id);
        if (userIndex !== -1) {
            currentRoomUsers.splice(userIndex, 1);
        }
        
        // Add user to new room
        this.currentRoom = roomId;
        if (this.currentUser) {
            this.rooms[this.currentRoom].users.push(this.currentUser);
        }
        
        // Update UI
        document.querySelectorAll('.room-item').forEach(room => {
            room.classList.remove('active');
        });
        document.querySelector(`[data-room="${roomId}"]`).classList.add('active');
        
        // Load room messages
        this.loadRoomMessages();
        this.updateUsersList();
        this.updateRoomCounts();
        
        this.addSystemMessage(`Te has cambiado a la sala ${this.rooms[roomId].name}`);
    }

    loadRoomMessages() {
        const container = document.getElementById('messages-container');
        container.innerHTML = '';
        
        const roomMessages = this.messages[this.currentRoom] || [];
        roomMessages.forEach(message => {
            this.displayMessage(message);
        });
    }

    handleTyping() {
        if (!this.currentUser) return;
        
        // Clear previous timeout
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Hide typing indicator after 2 seconds of inactivity
        this.typingTimeout = setTimeout(() => {
            this.hideTypingIndicator();
        }, 2000);
    }

    showTypingIndicator() {
        document.getElementById('typing-indicator').style.display = 'flex';
    }

    hideTypingIndicator() {
        document.getElementById('typing-indicator').style.display = 'none';
    }

    toggleEmojiPicker() {
        const picker = document.getElementById('emoji-picker');
        picker.style.display = picker.style.display === 'none' ? 'block' : 'none';
    }

    insertEmoji(emoji) {
        const input = document.getElementById('message-input');
        input.value += emoji;
        input.focus();
        document.getElementById('emoji-picker').style.display = 'none';
    }

    selectFile() {
        document.getElementById('file-input').click();
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const message = {
                    id: Date.now(),
                    user: this.currentUser,
                    image: e.target.result,
                    timestamp: new Date(),
                    room: this.currentRoom
                };
                
                this.messages[this.currentRoom].push(message);
                this.displayImageMessage(message);
                this.scrollToBottom();
            };
            reader.readAsDataURL(file);
        }
    }

    displayImageMessage(message) {
        const container = document.getElementById('messages-container');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${message.user.id === this.currentUser?.id ? 'own' : ''}`;
        
        messageEl.innerHTML = `
            <div class="message-avatar">${message.user.avatar}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-author">${message.user.name}</span>
                    <span class="message-time">${this.formatTime(message.timestamp)}</span>
                </div>
                <img src="${message.image}" class="message-image" onclick="this.style.transform = this.style.transform ? '' : 'scale(2)'">
            </div>
        `;
        
        container.appendChild(messageEl);
    }

    updateConnectionStatus(online) {
        const indicator = document.querySelector('.status-indicator');
        const text = document.querySelector('.status-text');
        
        if (online) {
            indicator.classList.add('online');
            text.textContent = 'Conectado';
        } else {
            indicator.classList.remove('online');
            text.textContent = 'Desconectado';
        }
    }

    updateUsersList() {
        const container = document.getElementById('users-list');
        const roomUsers = this.rooms[this.currentRoom].users;
        
        container.innerHTML = roomUsers.map(user => `
            <div class="user-item">
                <div class="user-avatar">${user.avatar}</div>
                <div class="user-name">${user.name}</div>
                <div class="user-status"></div>
            </div>
        `).join('');
    }

    updateRoomCounts() {
        Object.keys(this.rooms).forEach(roomId => {
            const roomEl = document.querySelector(`[data-room="${roomId}"] .room-count`);
            if (roomEl) {
                roomEl.textContent = this.rooms[roomId].users.length;
            }
        });
        
        // Update total users count
        const totalUsers = Object.values(this.rooms).reduce((sum, room) => sum + room.users.length, 0);
        document.getElementById('users-count').textContent = totalUsers;
    }

    simulateOnlineUsers() {
        const botUsers = [
            { id: 'bot1', name: 'ChatBot', avatar: '🤖' },
            { id: 'bot2', name: 'Helper', avatar: '🦄' },
            { id: 'bot3', name: 'Moderator', avatar: '👮' }
        ];
        
        botUsers.forEach(user => {
            const randomRoom = Object.keys(this.rooms)[Math.floor(Math.random() * Object.keys(this.rooms).length)];
            this.rooms[randomRoom].users.push(user);
            this.users[user.id] = user;
        });
        
        this.updateRoomCounts();
    }

    simulateMessageResponse() {
        // Simulate other users responding occasionally
        if (Math.random() < 0.3) {
            setTimeout(() => {
                const responses = [
                    '¡Hola! 👋',
                    'Interesante punto de vista 🤔',
                    '¡Totalmente de acuerdo! 👍',
                    'Gracias por compartir 😊',
                    '¿Alguien más piensa lo mismo? 🤷‍♂️'
                ];
                
                const botUsers = Object.values(this.users).filter(u => u.id.toString().startsWith('bot'));
                if (botUsers.length > 0) {
                    const randomBot = botUsers[Math.floor(Math.random() * botUsers.length)];
                    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                    
                    const message = {
                        id: Date.now() + Math.random(),
                        user: randomBot,
                        text: randomResponse,
                        timestamp: new Date(),
                        room: this.currentRoom
                    };
                    
                    this.messages[this.currentRoom].push(message);
                    this.displayMessage(message);
                    
                    if (this.settings.desktopNotifications) {
                        this.showDesktopNotification(randomBot.name, randomResponse);
                    }
                }
            }, 1000 + Math.random() * 3000);
        }
    }

    openSettings() {
        document.getElementById('settings-modal').classList.add('show');
        
        // Load current settings
        document.getElementById('sound-notifications').checked = this.settings.soundNotifications;
        document.getElementById('desktop-notifications').checked = this.settings.desktopNotifications;
        document.getElementById('theme-select').value = this.settings.theme;
        document.getElementById('font-size-select').value = this.settings.fontSize;
    }

    toggleSidebar() {
        const sidebar = document.getElementById('chat-sidebar');
        sidebar.classList.toggle('show');
    }

    loadSettings() {
        const saved = localStorage.getItem('chat-settings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
        this.applyTheme();
        this.applyFontSize();
    }

    saveSettings() {
        localStorage.setItem('chat-settings', JSON.stringify(this.settings));
    }

    applyTheme() {
        document.body.className = `theme-${this.settings.theme}`;
    }

    applyFontSize() {
        document.body.classList.remove('font-small', 'font-medium', 'font-large');
        document.body.classList.add(`font-${this.settings.fontSize}`);
    }

    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    showDesktopNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: '💬'
            });
        }
    }

    playNotificationSound() {
        // Create a simple notification sound using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.2);
    }

    scrollToBottom() {
        const container = document.getElementById('messages-container');
        container.scrollTop = container.scrollHeight;
    }

    showNotification(message) {
        // Simple notification system
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2ecc71;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Global functions for modal management
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}