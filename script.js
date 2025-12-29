// ========== VARIABLES GLOBALES ==========
let userData = null;
let chatHistory = [];

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', function() {
    // Simular carga de recursos
    setTimeout(() => {
        // Verificar si ya está logueado
        const savedUser = localStorage.getItem('ct_user');
        const isGuest = localStorage.getItem('ct_guest') === 'true';
        
        if (savedUser) {
            // Usuario logueado anteriormente
            userData = JSON.parse(savedUser);
            initApp();
            showMainApp();
        } else if (isGuest) {
            // Usuario invitado
            initApp();
            showMainApp();
        } else {
            // Mostrar pantalla de login
            goTo('login');
            initGoogleSignIn();
        }
    }, 2000);
});

// ========== GOOGLE SIGN-IN ==========
function initGoogleSignIn() {
    // Inicializar Google Sign-In después de un breve retraso
    setTimeout(() => {
        if (typeof google !== 'undefined') {
            google.accounts.id.initialize({
                client_id: 'TU_CLIENT_ID_GOOGLE.apps.googleusercontent.com',
                callback: handleCredentialResponse,
                auto_select: false,
                cancel_on_tap_outside: true,
            });
            
            google.accounts.id.renderButton(
                document.getElementById('googleSignIn'),
                {
                    theme: 'outline',
                    size: 'large',
                    width: '100%',
                    text: 'continue_with',
                    shape: 'rectangular',
                    logo_alignment: 'left'
                }
            );
            
            // También mostrar el botón One Tap
            google.accounts.id.prompt();
        } else {
            console.warn('Google Sign-In no disponible');
            document.getElementById('googleSignIn').innerHTML = `
                <button class="btn" onclick="alert('Google Sign-In no disponible en este momento')">
                    <span>🔴</span> Google Sign-In
                </button>
            `;
        }
    }, 500);
}

function handleCredentialResponse(response) {
    // Decodificar el token JWT
    const responsePayload = decodeJWT(response.credential);
    
    if (responsePayload) {
        userData = {
            name: responsePayload.name || responsePayload.given_name,
            email: responsePayload.email,
            picture: responsePayload.picture,
            googleId: responsePayload.sub,
            isGoogleUser: true
        };
        
        // Guardar en localStorage
        localStorage.setItem('ct_user', JSON.stringify(userData));
        localStorage.removeItem('ct_guest'); // Eliminar modo invitado si existe
        
        // Iniciar aplicación
        initApp();
        showMainApp();
        
        // Mostrar mensaje de bienvenida
        alert(`¡Bienvenido ${userData.name}!`);
    }
}

function decodeJWT(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Error decodificando JWT:', error);
        return null;
    }
}

// ========== MODO INVITADO ==========
function skipLogin() {
    userData = {
        name: 'Invitado',
        email: '',
        picture: '',
        isGuest: true
    };
    
    localStorage.setItem('ct_guest', 'true');
    localStorage.removeItem('ct_user'); // Limpiar cualquier login anterior
    
    initApp();
    showMainApp();
    alert('Modo invitado activado. Algunas funciones pueden ser limitadas.');
}

// ========== INICIALIZAR APLICACIÓN ==========
function initApp() {
    // Configurar modo oscuro
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark');
        const toggle = document.getElementById('darkToggle');
        if (toggle) toggle.checked = true;
    }
    
    // Cargar perfil
    const savedPhoto = localStorage.getItem('ct_photo');
    if (savedPhoto) {
        document.getElementById('profilePreview').src = savedPhoto;
    }
    
    // Inicializar chat
    resetChat();
    setupQuickButtons();
    
    // Actualizar interfaz de usuario
    updateUserInterface();
}

function showMainApp() {
    // Mostrar header
    document.querySelector('.app-header').style.display = 'flex';
    
    // Ir a home
    goTo('home');
}

function updateUserInterface() {
    if (userData) {
        // Actualizar saludo
        document.getElementById('userGreeting').textContent = `👋 ${userData.name}`;
        document.getElementById('welcomeText').textContent = `👋 Hola, ${userData.name}`;
        
        // Actualizar perfil
        document.getElementById('userName').textContent = userData.name;
        document.getElementById('userEmail').textContent = userData.email || 'Usuario invitado';
        
        // Actualizar foto de perfil si es de Google
        if (userData.picture && !localStorage.getItem('ct_photo')) {
            document.getElementById('profilePreview').src = userData.picture;
        }
    }
}

// ========== NAVEGACIÓN ==========
function goTo(id) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Mostrar pantalla seleccionada
    const targetScreen = document.getElementById(id);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
    
    // Ocultar menú
    document.getElementById('topMenu').classList.remove('active');
}

function toggleMenu() {
    document.getElementById('topMenu').classList.toggle('active');
}

// ========== LOGOUT ==========
function logout() {
    if (confirm('¿Cerrar sesión?')) {
        // Limpiar datos de usuario
        userData = null;
        localStorage.removeItem('ct_user');
        localStorage.removeItem('ct_guest');
        
        // Cerrar sesión de Google si existe
        if (typeof google !== 'undefined' && google.accounts) {
            google.accounts.id.disableAutoSelect();
            google.accounts.id.revoke(localStorage.getItem('ct_user_email'), done => {
                console.log('Sesión de Google cerrada');
            });
        }
        
        // Ocultar header
        document.querySelector('.app-header').style.display = 'none';
        
        // Volver a login
        goTo('login');
        initGoogleSignIn();
    }
}

// ========== CONTACTO ==========
function callCompany() {
    if (confirm('¿Llamar al soporte técnico?\nTel: 784-138-5606')) {
        window.location.href = 'tel:+527841385606';
    }
}

function openWhatsApp() {
    window.open('https://wa.me/527841385606?text=Hola%20necesito%20soporte%20técnico', '_blank');
}

// ========== MODO OSCURO ==========
function toggleDark() {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem('darkMode', isDark);
}

// ========== PERFIL ==========
function saveProfile() {
    const newName = document.getElementById('userName').textContent;
    const photo = document.getElementById('profilePreview').src;
    
    if (userData) {
        userData.name = newName;
        
        // Actualizar en localStorage si no es invitado
        if (!userData.isGuest) {
            localStorage.setItem('ct_user', JSON.stringify(userData));
        }
        
        localStorage.setItem('ct_photo', photo);
        
        updateUserInterface();
        alert('✅ Perfil actualizado');
        goTo('home');
    }
}

function loadPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('⚠️ Solo se permiten imágenes');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es muy grande (máximo 5MB)');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('profilePreview').src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removePhoto() {
    if (confirm('¿Eliminar foto de perfil?')) {
        const defaultPhoto = userData?.picture || 
                           'https://ui-avatars.com/api/?name=' + 
                           encodeURIComponent(userData?.name || 'Usuario') + 
                           '&background=4f46e5&color=fff&size=100';
        
        document.getElementById('profilePreview').src = defaultPhoto;
        localStorage.removeItem('ct_photo');
    }
}

// ========== CHATBOT ==========
function resetChat() {
    if (chatHistory.length > 0 && !confirm('¿Reiniciar conversación?')) {
        return;
    }
    
    chatHistory = [];
    localStorage.removeItem('chat_history');
    
    const chatbox = document.getElementById('chatbox');
    if (chatbox) {
        chatbox.innerHTML = `
        <div class="bot-msg">
            🤖 ¡Hola${userData ? ' ' + userData.name : ''}! Soy tu asistente técnico.<br><br>
            ¿Qué problema tiene tu computadora?<br>
            Puedes escribirme o usar los botones de abajo.
        </div>`;
        chatbox.scrollTop = chatbox.scrollHeight;
    }
}

function setupQuickButtons() {
    const quickButtons = [
        { text: '🐢 Lenta', value: 'lenta' },
        { text: '⚡ No enciende', value: 'no enciende' },
        { text: '🔥 Calienta', value: 'calienta' },
        { text: '🦠 Virus', value: 'virus' },
        { text: '📡 Internet', value: 'internet' },
        { text: '💙 Pantalla azul', value: 'pantalla azul' }
    ];
    
    const container = document.getElementById('quickButtons');
    if (container) {
        container.innerHTML = quickButtons.map(btn => 
            `<button onclick="quick('${btn.value}')">${btn.text}</button>`
        ).join('');
    }
}

function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    
    if (!message) {
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
        return;
    }
    
    addUserMessage(message);
    input.value = '';
    
    setTimeout(() => {
        const response = getBotResponse(message);
        addBotMessage(response);
    }, 500);
}

function quick(text) {
    addUserMessage(text);
    
    setTimeout(() => {
        const response = getBotResponse(text);
        addBotMessage(response);
    }, 500);
}

function addUserMessage(text) {
    const chatbox = document.getElementById('chatbox');
    if (chatbox) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'user-msg';
        msgDiv.textContent = '👤 ' + text;
        chatbox.appendChild(msgDiv);
        
        chatHistory.push({ type: 'user', text: text, time: new Date() });
        saveChatHistory();
        chatbox.scrollTop = chatbox.scrollHeight;
    }
}

function addBotMessage(text) {
    const chatbox = document.getElementById('chatbox');
    if (chatbox) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'bot-msg';
        msgDiv.innerHTML = '🤖 ' + text;
        chatbox.appendChild(msgDiv);
        
        chatHistory.push({ type: 'bot', text: text, time: new Date() });
        saveChatHistory();
        chatbox.scrollTop = chatbox.scrollHeight;
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function startVoice() {
    if (!('webkitSpeechRecognition' in window)) {
        alert('⚠️ Tu navegador no soporta reconocimiento de voz');
        return;
    }
    
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'es-MX';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    const input = document.getElementById('userInput');
    const originalPlaceholder = input.placeholder;
    input.placeholder = '🎤 Habla ahora...';
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        input.value = transcript;
        input.placeholder = originalPlaceholder;
        sendMessage();
    };
    
    recognition.onerror = function() {
        input.placeholder = 'Error en voz. Intenta de nuevo.';
        setTimeout(() => {
            input.placeholder = originalPlaceholder;
        }, 2000);
    };
    
    recognition.start();
}

function getBotResponse(message) {
    message = message.toLowerCase();
    
    const responses = {
        'lenta': '🐢 <b>Computadora lenta:</b><br>1. Libera espacio en disco<br>2. Desactiva programas al inicio<br>3. Ejecuta antivirus<br>4. Considera más RAM o SSD',
        'no enciende': '⚡ <b>No enciende:</b><br>1. Verifica corriente eléctrica<br>2. Prueba otro cargador<br>3. Retira batería (si es laptop)<br>4. Presiona botón 30 segundos',
        'calienta': '🔥 <b>Sobrecalentamiento:</b><br>1. Limpia ventiladores<br>2. Usa en superficie plana<br>3. Cambia pasta térmica<br>4. Considera base refrigeradora',
        'virus': '🦠 <b>Posible virus:</b><br>1. Ejecuta antivirus actualizado<br>2. Usa Malwarebytes (gratis)<br>3. Restaura sistema<br>4. Haz backup de datos importantes',
        'internet': '📡 <b>Problema de internet:</b><br>1. Reinicia router/módem<br>2. Prueba con cable Ethernet<br>3. Actualiza drivers de red<br>4. Verifica firewall/antivirus',
        'pantalla azul': '💙 <b>Pantalla azul:</b><br>1. Anota código de error<br>2. Actualiza drivers<br>3. Prueba memoria RAM<br>4. Restaura sistema a punto anterior',
        'hola': '¡Hola! 👋 ¿En qué puedo ayudarte con tu computadora hoy?',
        'gracias': '¡De nada! 😊 ¿Necesitas ayuda con algo más?',
        'adios': '¡Hasta luego! 👋 Recuerda hacer mantenimiento cada 6 meses.'
    };
    
    for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) {
            return response;
        }
    }
    
    return '🤔 Entiendo. ¿Podrías dar más detalles?<br>También puedes usar los botones de problemas comunes arriba.';
}

function saveChatHistory() {
    if (chatHistory.length > 0) {
        localStorage.setItem('chat_history', JSON.stringify(chatHistory.slice(-50)));
    }
}

// ========== LIMPIAR DATOS ==========
function clearData() {
    if (confirm('⚠️ ¿Borrar todos los datos locales?\n\nEsto incluye:\n• Historial de chat\n• Configuraciones\n• Foto de perfil\n\n(No afecta tu cuenta de Google)')) {
        localStorage.removeItem('chat_history');
        localStorage.removeItem('ct_photo');
        localStorage.removeItem('darkMode');
        
        // Resetear chat
        resetChat();
        
        // Resetear modo oscuro
        document.body.classList.remove('dark');
        document.getElementById('darkToggle').checked = false;
        
        alert('✅ Datos borrados correctamente');
    }
}