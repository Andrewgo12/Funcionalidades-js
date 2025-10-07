// Inicializar chat cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const chat = new ChatRoom();
    
    // Hacer la instancia del chat accesible globalmente
    window.chat = chat;
    
    // Mostrar información en consola
    console.log('💬 ChatRoom - Chat en Tiempo Real');
    console.log('Funcionalidades disponibles:');
    console.log('- Salas de chat múltiples');
    console.log('- Mensajes en tiempo real simulado');
    console.log('- Envío de imágenes');
    console.log('- Emojis y notificaciones');
    console.log('- Configuración personalizable');
});