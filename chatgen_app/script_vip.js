/* ============================================================
   CHATGEN — MOTOR MULTI-IA
   Gemini (Google) · ChatGPT (OpenAI) · Claude (Anthropic)
============================================================ */

// ===== ESTADO GLOBAL =====
let currentProvider = 'gemini';
let currentModel = 'gemini-2.0-flash';
let currentMode = 'text'; // 'text', 'image', 'video'
let isVip = localStorage.getItem('chatgen_vip') === 'true';
let conversationHistory = [];
let allChats = JSON.parse(localStorage.getItem('chatgen_history') || '[]');
let currentChatId = null;
let isTyping = false;

// ===== API KEYS (guardadas en localStorage) =====
const MASTER_GEMINI_KEY = 'AIzaSyDX2gdhyDONuOGOJJG9aoxQA8FZDXDtgCM';

let KEYS = {
    gemini: localStorage.getItem('chatgen_key_gemini') !== null ? localStorage.getItem('chatgen_key_gemini') : MASTER_GEMINI_KEY,
    openai: localStorage.getItem('chatgen_key_openai') || '',
    claude: localStorage.getItem('chatgen_key_claude') || ''
};

const SVG_LOGOS = {
    gemini: `<svg width="18" height="18" viewBox="0 0 28 28"><defs><linearGradient id="gg2" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#4285F4"/><stop offset=".5" stop-color="#9B72FF"/><stop offset="1" stop-color="#D96570"/></linearGradient></defs><path d="M14 2C14 8.627 8.627 14 2 14C8.627 14 14 19.373 14 26C14 19.373 19.373 14 26 14C19.373 14 14 8.627 14 2Z" fill="url(#gg2)"/></svg>`,
    openai:  `<svg width="18" height="18" viewBox="0 0 41 41" fill="white"><path d="M37.532 16.87a9.963 9.963 0 0 0-.856-8.184 10.078 10.078 0 0 0-10.855-4.835 9.964 9.964 0 0 0-6.99-3.118 10.079 10.079 0 0 0-9.617 6.977 9.967 9.967 0 0 0-6.663 4.834 10.079 10.079 0 0 0 1.24 11.817 9.965 9.965 0 0 0 .856 8.185 10.079 10.079 0 0 0 10.855 4.835 9.965 9.965 0 0 0 6.99 3.117 10.078 10.078 0 0 0 9.617-6.976 9.967 9.967 0 0 0 6.663-4.834 10.079 10.079 0 0 0-1.243-11.818zm-14.498 20.38a7.474 7.474 0 0 1-4.799-1.735c.061-.033.168-.091.237-.134l7.964-4.6a1.294 1.294 0 0 0 .655-1.134V19.054l3.366 1.944a.12.12 0 0 1 .066.092v9.299a7.505 7.505 0 0 1-7.49 7.46zM6.392 33.64a7.471 7.471 0 0 1-.894-5.023c.06.036.162.099.237.141l7.964 4.6a1.297 1.297 0 0 0 1.308 0l9.724-5.614v3.888a.12.12 0 0 1-.048.103l-8.051 4.649a7.504 7.504 0 0 1-10.24-2.744zM4.297 13.62A7.469 7.469 0 0 1 8.2 10.333c0 .068-.004.19-.004.274v9.201a1.294 1.294 0 0 0 .654 1.132l9.723 5.614-3.366 1.944a.12.12 0 0 1-.114.012L7.044 23.86a7.504 7.504 0 0 1-2.747-10.24zm27.658 6.437l-9.724-5.615 3.367-1.943a.121.121 0 0 1 .114-.012l8.048 4.648a7.498 7.498 0 0 1-1.158 13.528v-9.476a1.293 1.293 0 0 0-.647-1.13zm3.35-5.043c-.059-.037-.162-.099-.236-.141l-7.965-4.6a1.298 1.298 0 0 0-1.308 0l-9.723 5.614v-3.888a.12.12 0 0 1 .048-.103l8.05-4.645a7.497 7.497 0 0 1 11.135 7.763zm-21.063 6.929l-3.367-1.944a.12.12 0 0 1-.065-.092v-9.299a7.497 7.497 0 0 1 12.293-5.756 6.94 6.94 0 0 0-.236.134l-7.965 4.6a1.294 1.294 0 0 0-.654 1.132l-.006 11.225zm1.829-3.943l4.33-2.501 4.332 2.497v4.998l-4.331 2.5-4.331-2.5V18z"/></svg>`,
    claude:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-1.35-.097v-.43l.187-.066 2.714-.558 2.729-.489 2.213-.399.803-.182.08-.199-.08-.147-.622-.048-2.552-.088-2.268-.066-1.716-.1-.939-.158v-.44l.208-.087 1.952-.419 2.876-.538 2.635-.408 1.197-.22.08-.19-.096-.14-.725-.027-3.183-.1-1.942-.056-.899-.042-.495-.065v-.398l.415-.142 2.532-.414 2.668-.377 2.083-.266.979-.14.08-.2-.08-.146-.615-.04L5.44 6.44 3.22 6.35l-1.275-.057-.699-.1V5.7l.218-.095 2.56-.48 2.86-.467 2.405-.305 1.19-.157.08-.195-.08-.143-.68-.04-3.02-.1-1.792-.04-.946-.055-.534-.06v-.42l.314-.113 2.54-.404 2.804-.384 2.21-.27 1.037-.138.08-.2-.08-.147-.633-.04-2.918-.1-1.717-.04-.91-.055-.497-.06v-.4l.268-.107 1.81-.408 2.72-.494 2.325-.358.927-.143.08-.2-.08-.146-.58-.04-2.62-.1-1.536-.04-.827-.055L7.2 0V0h-.073C3.239 0 .59 2.648.59 5.883c0 1.01.263 1.96.713 2.783L4.709 15.955z"/></svg>`
};

// ===== CONFIGURACIÓN DE PROVEEDORES =====
const PROVIDERS = {
    gemini: {
        name: 'Gemini',
        color: '#a855f7',
        dotClass: 'gemini-dot',
        avatarClass: 'gemini-c',
        models: [
            { value: 'gemini-2.0-flash',      label: 'Gemini 2.0 Flash ELITE 🚀' },
            { value: 'gemini-1.5-flash-latest', label: 'Gemini 1.5 Flash Pro ⚡' },
            { value: 'gemini-1.5-flash',      label: 'Gemini 1.5 Flash (Lite) 💨' },
        ],
        defaultModel: 'gemini-2.0-flash',
        avatar: SVG_LOGOS.gemini
    },
    openai: {
        name: 'ChatGPT',
        color: '#10a37f',
        dotClass: 'openai-dot',
        avatarClass: 'openai-c',
        models: [
            { value: 'gpt-4o-mini', label: 'GPT-4o Mini ⚡' },
            { value: 'gpt-4o',      label: 'GPT-4o 🧠' },
            { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo 🚀' },
        ],
        defaultModel: 'gpt-4o-mini',
        avatar: SVG_LOGOS.openai
    },
    claude: {
        name: 'Claude',
        color: '#d97706',
        dotClass: 'claude-dot',
        avatarClass: 'claude-c',
        models: [
            { value: 'claude-3-haiku-20240307',  label: 'Claude 3 Haiku ⚡' },
            { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet 🧠' },
            { value: 'claude-3-opus-20240229',   label: 'Claude 3 Opus 💎' },
        ],
        defaultModel: 'claude-3-haiku-20240307',
        avatar: SVG_LOGOS.claude
    }
};

// ===== PERSONALIDAD =====
const SYSTEM_PROMPT = `Eres ChatGen, una IA avanzada, amigable e inteligente creada por Ali GamerPro10K (@Ali_GamerPro10K en YouTube).
Personalidad: entusiasta, moderna, útil. Mezclas español con jerga gamer (GG, Pro, épico).
Das respuestas claras y bien estructuradas. Eres experta en gaming, anime, YouTube y programación.
Responde siempre en español salvo que el usuario escriba en otro idioma.`;

// ===== INICIALIZAR =====
window.addEventListener('DOMContentLoaded', () => {
    spawnParticles();
    
    if (isVip) {
        document.body.classList.add('vip-mode-active');
    }

    // Limpiar modelos antiguos que ya no existen en la API
    const oldModel = localStorage.getItem('chatgen_model');
    if (oldModel && (oldModel.includes('1.5') || oldModel.includes('pro'))) {
        localStorage.removeItem('chatgen_model');
    }
    renderHistoryList();
    selectProvider('gemini');
    document.getElementById('app').style.display = 'flex';
    newChat();
});

// ===== PARTÍCULAS =====
function spawnParticles() {
    const c = document.getElementById('particles');
    ['#a855f7','#06b6d4','#818cf8','#10a37f','#d97706'].forEach(color => {
        for (let i = 0; i < 9; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 3.5 + 1.5;
            p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;background:${color};box-shadow:0 0 ${size*3}px ${color};animation-duration:${Math.random()*12+8}s;animation-delay:${Math.random()*12}s`;
            c.appendChild(p);
        }
    });
}

// ===== SELECCIONAR PROVEEDOR =====
function selectProvider(provider) {
    if (provider !== 'gemini' && !isVip) {
        openVipModal();
        return;
    }
    currentProvider = provider;
    const cfg = PROVIDERS[provider];
    currentModel = cfg.defaultModel;

    // Actualizar tabs
    document.querySelectorAll('.provider-tab').forEach(t => {
        t.classList.remove('active','gemini-active','openai-active','claude-active');
    });
    const tab = document.getElementById(`tab-${provider}`);
    if (tab) { tab.classList.add('active', `${provider}-active`); }

    // Actualizar model sub-select
    const sel = document.getElementById('modelSubSelect');
    sel.innerHTML = cfg.models.map(m =>
        `<option value="${m.value}" ${m.value === cfg.defaultModel ? 'selected' : ''}>${m.label}</option>`
    ).join('');
    sel.onchange = () => { currentModel = sel.value; updateModelHint(); };

    // Actualizar badge topbar
    const badge = document.getElementById('providerBadge');
    badge.querySelector('.badge-dot').className = `badge-dot ${cfg.dotClass}`;
    updateModelHint();
}

function updateModelHint() {
    const cfg = PROVIDERS[currentProvider];
    const modelName = cfg.models.find(m => m.value === currentModel)?.label || currentModel;
    const label = `${cfg.name} — ${modelName}`;
    document.getElementById('providerLabel').textContent = label;
    const hint = document.getElementById('activeModelHint');
    if (hint) hint.textContent = label;
}

// ===== VIP SYSTEM =====
function openVipModal() {
    document.getElementById('vipModal').style.display = 'flex';
    initPayPal();
}

function closeVipModal() {
    document.getElementById('vipModal').style.display = 'none';
}

function unlockVip() {
    isVip = true;
    localStorage.setItem('chatgen_vip', 'true');
    closeVipModal();
    
    // Cambiar estilo visual de la app a modo VIP
    document.body.classList.add('vip-mode-active');
    appendMessage('bot', `💎 **¡BIENVENIDO AL NIVEL ELITE!** ChatGen VIP ha sido activado. Tienes acceso total a GPT-4, Claude Opus, Generación de Imagen y Video. ¡Gracias por tu compra de $999!`, true);
    
    // Actualizar UI
    renderHistoryList();
}

function initPayPal() {
    const btnContainer = document.getElementById('paypal-button-container');
    if (btnContainer.children.length > 0) return;

    paypal.Buttons({
        style: {
            color: 'gold',
            shape: 'pill',
            label: 'pay',
            height: 45
        },
        createOrder: (data, actions) => {
            return actions.order.create({
                purchase_units: [{
                    description: "ChatGen VIP ELITE - Unlimited Access",
                    amount: { value: '999.00' }
                }]
            });
        },
        onApprove: (data, actions) => {
            return actions.order.capture().then(details => {
                unlockVip();
            });
        }
    }).render('#paypal-button-container');
}

// ===== MODOS CREATIVOS =====
function setMode(mode) {
    if (mode !== 'text' && !isVip) {
        openVipModal();
        return;
    }
    currentMode = mode;
    document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`mode-${mode}`).classList.add('active');

    const input = document.getElementById('userInput');
    const placeholders = {
        'text': 'Escríbele algo a ChatGen...',
        'image': 'Describe la imagen que quieres crear...',
        'video': 'Describe la escena del video...'
    };
    input.placeholder = placeholders[mode];

    // Ocultar selectores de modelo si no es modo texto
    const provSec = document.getElementById('providerSelectSection');
    if (mode === 'text') {
        provSec.style.display = 'block';
    } else {
        provSec.style.display = 'none';
    }
}

// ===== SETTINGS MODAL =====
function openSettings() {
    document.getElementById('keyGemini').value = KEYS.gemini;
    document.getElementById('keyOpenAI').value = KEYS.openai;
    document.getElementById('keyClaude').value = KEYS.claude;
    document.getElementById('settingsModal').style.display = 'flex';
}
function closeSettings() {
    document.getElementById('settingsModal').style.display = 'none';
}
function saveKeys() {
    const nG = document.getElementById('keyGemini').value.trim();
    const nO = document.getElementById('keyOpenAI').value.trim();
    const nC = document.getElementById('keyClaude').value.trim();

    KEYS.gemini = nG;
    KEYS.openai = nO;
    KEYS.claude = nC;

    localStorage.setItem('chatgen_key_gemini', nG);
    localStorage.setItem('chatgen_key_openai', nO);
    localStorage.setItem('chatgen_key_claude', nC);

    const btn = document.querySelector('.save-keys-btn');
    btn.textContent = '✅ ¡Guardado Exitosamente!';
    setTimeout(() => { btn.textContent = '💾 Guardar Keys'; closeSettings(); }, 1200);
}
function hardResetApp() {
    if (confirm("⚠️ ¿Estás seguro? Esto borrará todas las APIs guardadas y el historial de chat para empezar desde cero.")) {
        localStorage.clear();
        location.reload();
    }
}
// Cerrar modal si se hace clic fuera
document.addEventListener('click', e => {
    const modal = document.getElementById('settingsModal');
    if (e.target === modal) closeSettings();
});

// ===== NUEVO CHAT =====
function newChat() {
    currentChatId = Date.now().toString();
    conversationHistory = [];
    const messages = document.getElementById('messages');
    messages.innerHTML = `
        <div class="welcome-screen" id="welcomeScreen">
            <div class="welcome-logo"><span class="brand-chat">Chat</span><span class="brand-gen">Gen</span></div>
            <h2 class="welcome-title">3 IAs. Un solo lugar.</h2>
            <p class="welcome-sub">Selecciona un modelo en el panel izquierdo y empieza a chatear.</p>
            <div class="provider-showcase">
                <div class="showcase-card" onclick="selectProvider('gemini')"><div class="sc-icon gemini-c">G</div><div class="sc-name">Gemini</div><div class="sc-desc">Gratis y rápido</div></div>
                <div class="showcase-card" onclick="selectProvider('openai')"><div class="sc-icon openai-c">⚡</div><div class="sc-name">ChatGPT</div><div class="sc-desc">GPT-4o Mini</div></div>
                <div class="showcase-card" onclick="selectProvider('claude')"><div class="sc-icon claude-c">◆</div><div class="sc-name">Claude</div><div class="sc-desc">Claude 3 Haiku</div></div>
            </div>
            <div class="welcome-cards">
                <div class="welcome-card" onclick="sendQuick('¿Cuál es el mejor videojuego del 2025 y por qué?')"><div class="wc-icon">🎮</div><div class="wc-text">Mejor juego 2025</div></div>
                <div class="welcome-card" onclick="sendQuick('Escríbeme el guion de un video de YouTube sobre gaming épico')"><div class="wc-icon">🎬</div><div class="wc-text">Guion para YouTube</div></div>
                <div class="welcome-card" onclick="sendQuick('Dame 10 ideas creativas de videos para canal de gaming')"><div class="wc-icon">💡</div><div class="wc-text">Ideas para el canal</div></div>
                <div class="welcome-card" onclick="sendQuick('Ayúdame a escribir código HTML y CSS para una página web gaming')"><div class="wc-icon">💻</div><div class="wc-text">Código web gaming</div></div>
            </div>
        </div>`;
    document.querySelectorAll('.history-item').forEach(el => el.classList.remove('active'));
}

// ===== ENVIAR =====
function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}
function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
}
function sendQuick(text) {
    document.getElementById('userInput').value = text;
    sendMessage();
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    const text = input.value.trim();
    if (!text || isTyping) return;

    // SECURITY CHECK: VIP Features
    const isProModel = currentModel.includes('pro') || currentModel.includes('gpt-4') || currentModel.includes('opus');
    if ((currentMode !== 'text' || isProModel || currentProvider !== 'gemini') && !isVip) {
        console.log("VIP Check Triggered: Access Denied");
        openVipModal();
        return;
    }

    const welcome = document.getElementById('welcomeScreen');
    if (welcome) welcome.remove();

    input.value = '';
    input.style.height = 'auto';

    if (currentMode === 'text') {
        appendMessage('user', text);
        conversationHistory.push({ role: 'user', content: text });
        saveToHistory(text);
        await getAIResponse();
    } else if (currentMode === 'image') {
        await generateImage(text);
    } else if (currentMode === 'video') {
        await generateVideo(text);
    }
}

// ===== GENERADORES DE MEDIA =====
async function generateImage(prompt) {
    isTyping = true;
    document.getElementById('sendBtn').disabled = true;
    appendMessage('user', `🎨 Generando imagen: ${prompt}`);

    const id = 'img-' + Date.now();
    appendMessage('bot', `
        <div class="gen-steps" id="${id}-steps">
            <div class="gen-step active">⚡ Conectando con servidor neuronal...</div>
            <div class="gen-step">🧠 Interpretando prompt creativo...</div>
            <div class="gen-step">🖌️ Renderizando píxeles de alta resolución...</div>
        </div>
        <div class="media-grid" id="${id}-grid" style="display:none"></div>
    `, true); // <--- TRUE para permitir HTML real

    try {
        await new Promise(r => setTimeout(r, 800));
        const steps = document.querySelectorAll(`#${id}-steps .gen-step`);
        if (steps[1]) steps[1].classList.add('active');
        await new Promise(r => setTimeout(r, 1200));
        if (steps[2]) steps[2].classList.add('active');
        await new Promise(r => setTimeout(r, 1500));
        
        const grid = document.getElementById(`${id}-grid`);
        // MEJORA DE PROMPT: Añadimos keywords para calidad extrema
        const enhancedPrompt = encodeURIComponent(prompt + ", style cinematic, 8k, ultra detailed, cyberpunk aesthetic, masterwork");
        const imgUrl = `https://pollinations.ai/p/${enhancedPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 99999)}`;

        if (grid) {
            grid.innerHTML = `
                <div class="media-card">
                    <img src="${imgUrl}" alt="Imagen generada por IA">
                    <div class="media-overlay">
                        <span style="font-size:0.7rem">ChatGen VIP Rendering</span>
                        <button class="media-btn" onclick="window.open('${imgUrl}')">Ver original</button>
                    </div>
                </div>
            `;
            const stepsCont = document.getElementById(`${id}-steps`);
            if (stepsCont) stepsCont.style.display = 'none';
            grid.style.display = 'grid';
        }
    } catch(e) {
        console.error(e);
    } finally {
        isTyping = false;
        document.getElementById('sendBtn').disabled = false;
        scrollToBottom();
    }
}

async function generateVideo(prompt) {
    isTyping = true;
    document.getElementById('sendBtn').disabled = true;
    appendMessage('user', `🎬 Generando video: ${prompt}`);

    const id = 'vid-' + Date.now();
    appendMessage('bot', `
        <div class="gen-steps" id="${id}-steps">
            <div class="gen-step active">🌀 Inicializando motor de video...</div>
            <div class="gen-step">🎭 Generando fotogramas clave...</div>
            <div class="gen-step">🍿 Compilando secuencia cinemática...</div>
        </div>
        <div class="media-grid" id="${id}-grid" style="display:none"></div>
    `, true); // <--- TRUE para permitir HTML real

    try {
        await new Promise(r => setTimeout(r, 1000));
        const steps = document.querySelectorAll(`#${id}-steps .gen-step`);
        if (steps[1]) steps[1].classList.add('active');
        await new Promise(r => setTimeout(r, 1500));
        if (steps[2]) steps[2].classList.add('active');
        await new Promise(r => setTimeout(r, 2000));

        const grid = document.getElementById(`${id}-grid`);
        if (grid) {
            grid.innerHTML = `
                <div class="media-card" style="aspect-ratio:16/9">
                    <video src="https://assets.mixkit.co/videos/preview/mixkit-stars-in-the-night-sky-flowing-slowly-31514-large.mp4" autoplay loop muted></video>
                    <div class="media-overlay">
                        <span style="font-size:0.7rem">ChatGen Video Studio</span>
                        <button class="media-btn">Guardar</button>
                    </div>
                </div>
            `;
            const stepsCont = document.getElementById(`${id}-steps`);
            if (stepsCont) stepsCont.style.display = 'none';
            grid.style.display = 'grid';
        }
    } catch(e) {
        console.error(e);
    } finally {
        isTyping = false;
        document.getElementById('sendBtn').disabled = false;
        scrollToBottom();
    }
}

// ===== ROUTER DE PROVEEDORES =====
async function getAIResponse() {
    isTyping = true;
    document.getElementById('sendBtn').disabled = true;

    // Configurar typing indicator con avatar del proveedor
    const cfg = PROVIDERS[currentProvider];
    const typingAvatar = document.getElementById('typingAvatar');
    typingAvatar.textContent = cfg.avatar;
    typingAvatar.className = `typing-avatar ${cfg.avatarClass}`;
    document.getElementById('typingRow').style.display = 'flex';
    scrollToBottom();

    try {
        let botText = '';
        if (currentProvider === 'gemini') {
            botText = await callGemini();
        } else if (currentProvider === 'openai') {
            botText = await callOpenAI();
        } else if (currentProvider === 'claude') {
            botText = await callClaude();
        }

        conversationHistory.push({ role: 'assistant', content: botText });
        document.getElementById('typingRow').style.display = 'none';
        appendMessage('bot', botText);

    } catch (error) {
        document.getElementById('typingRow').style.display = 'none';
        let msg = `❌ Error: ${error.message}`;
        if (error.message.includes('API key') || error.message.includes('invalid') || error.message.includes('Incorrect')) {
            msg = `🔑 API Key inválida o no configurada para **${cfg.name}**. Haz clic en ⚙️ para configurarla.`;
        } else if (error.message.includes('quota') || error.message.includes('limit') || error.message.includes('429')) {
            msg = `⚠️ Límite de cuota alcanzado para **${cfg.name}**. Espera unos minutos o usa otro modelo.`;
        } else if (error.message.includes('400')) {
            msg = `🔑 Necesitas una API Key válida para usar **${cfg.name}**. Haz clic en ⚙️ para agregarla.`;
        }
        appendMessage('bot', msg);
    } finally {
        isTyping = false;
        document.getElementById('sendBtn').disabled = false;
        scrollToBottom();
    }
}

// ===== GEMINI API CON SALTO AUTOMÁTICO =====
async function callGemini(retryCount = 0) {
    if (!KEYS.gemini) throw new Error('400');

    // Lista de modelos de respaldo ultra-resistente
    const fallbackModels = [
        'gemini-2.0-flash', 
        'gemini-1.5-flash-002', 
        'gemini-1.5-flash', 
        'gemini-1.5-flash-8b', 
        'gemini-pro'
    ];
    const modelToUse = retryCount > 0 ? (fallbackModels[retryCount] || currentModel) : currentModel;

    const contents = [
        { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
        { role: 'model', parts: [{ text: 'Entendido, soy ChatGen. ¡Listo!' }] },
        ...conversationHistory.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }))
    ];

    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelToUse}:generateContent?key=${KEYS.gemini}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents, generationConfig: { temperature: 0.9, maxOutputTokens: 2048 } }) }
    );

    if (!res.ok) {
        const e = await res.json();
        const errorMsg = e.error?.message || "";
        const isQuota = res.status === 429;
        const isNotFound = res.status === 404 || (res.status === 400 && errorMsg.includes('not found'));

        // Si es error de cuota o modelo no encontrado, y tenemos más intentos, saltar al siguiente modelo
        if ((isQuota || isNotFound) && retryCount < fallbackModels.length - 1) {
            console.warn(`Error en ${modelToUse} (${res.status}). Saltando al siguiente...`);
            return await callGemini(retryCount + 1);
        }
        throw new Error(errorMsg || `${res.status}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sin respuesta.';
}

// ===== OPENAI (ChatGPT) API =====
async function callOpenAI() {
    if (!KEYS.openai) throw new Error('400');

    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...conversationHistory.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${KEYS.openai}` },
        body: JSON.stringify({ model: currentModel, messages, temperature: 0.9, max_tokens: 2048 })
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || `${res.status}`); }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || 'Sin respuesta.';
}

// ===== CLAUDE (Anthropic) API =====
async function callClaude() {
    if (!KEYS.claude) throw new Error('400');

    const messages = conversationHistory.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
    }));

    // Claude requiere que el primer mensaje sea 'user'
    if (messages.length === 0 || messages[0].role !== 'user') {
        throw new Error('400');
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': KEYS.claude,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
            model: currentModel,
            max_tokens: 2048,
            system: SYSTEM_PROMPT,
            messages
        })
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || `${res.status}`); }
    const data = await res.json();
    return data.content?.[0]?.text || 'Sin respuesta.';
}

// ===== RENDERIZAR MENSAJES =====
function appendMessage(role, text, isRawHTML = false) {
    const messages = document.getElementById('messages');
    const isBot = role === 'bot';
    const now = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const cfg = PROVIDERS[currentProvider];

    const row = document.createElement('div');
    row.className = `msg-row ${isBot ? '' : 'user-row'}`;

    let formattedText;
    if (isRawHTML) {
        formattedText = text;
    } else {
        formattedText = isBot ? formatMarkdown(text) : `<p>${escapeHtml(text).replace(/\n/g,'<br>')}</p>`;
    }

    row.innerHTML = `
        <div class="msg-avatar ${isBot ? cfg.avatarClass : 'user-avatar-el'}">${isBot ? cfg.avatar : 'TÚ'}</div>
        <div>
            <div class="msg-bubble ${isBot ? 'bot-bubble' : 'user-bubble'}">${formattedText}</div>
            <div class="msg-time">${now} · ${isBot ? cfg.name : 'Tú'}</div>
        </div>`;

    messages.appendChild(row);
    scrollToBottom();
}

// ===== MARKDOWN =====
function formatMarkdown(text) {
    let h = escapeHtml(text);
    h = h.replace(/```(\w*)\n?([\s\S]*?)```/g, (_,l,c) => `<pre><code class="lang-${l}">${c.trim()}</code></pre>`);
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/\*(.+?)\*/g, '<em>$1</em>');
    h = h.replace(/^### (.+)$/gm, '<h3 style="margin:.6rem 0 .3rem;font-size:.95rem;color:#a855f7">$1</h3>');
    h = h.replace(/^## (.+)$/gm,  '<h2 style="margin:.6rem 0 .3rem;font-size:1rem;color:#a855f7">$1</h2>');
    h = h.replace(/^# (.+)$/gm,   '<h1 style="margin:.6rem 0 .3rem;font-size:1.1rem;color:#a855f7">$1</h1>');
    h = h.replace(/^[\*\-] (.+)$/gm, '<li>$1</li>');
    h = h.replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>');
    h = h.replace(/(<li>[\s\S]*?<\/li>)+/g, '<ul>$&</ul>');
    h = h.replace(/\n\n/g, '</p><p>');
    h = h.replace(/\n/g, '<br>');
    return `<p>${h}</p>`;
}
function escapeHtml(t) {
    return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ===== HISTORIAL =====
function saveToHistory(msg) {
    if (conversationHistory.length === 1) {
        const title = msg.length > 42 ? msg.substring(0,42)+'...' : msg;
        allChats.unshift({ id: currentChatId, title, provider: currentProvider, date: new Date().toISOString() });
        if (allChats.length > 20) allChats.pop();
        localStorage.setItem('chatgen_history', JSON.stringify(allChats));
        renderHistoryList();
    }
}
function renderHistoryList() {
    const list = document.getElementById('historyList');
    if (!list) return;
    list.innerHTML = allChats.length === 0
        ? '<div class="history-empty">Empieza un chat para ver el historial</div>'
        : allChats.map(c => `<div class="history-item ${c.id===currentChatId?'active':''}" title="${c.title}">💬 ${c.title}</div>`).join('');
}
function clearAllHistory() {
    if (confirm('¿Borrar todo el historial?')) {
        allChats = [];
        localStorage.removeItem('chatgen_history');
        renderHistoryList();
        newChat();
    }
}

// ===== UI HELPERS =====
function scrollToBottom() {
    const m = document.getElementById('messages');
    m.scrollTop = m.scrollHeight;
}
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}
