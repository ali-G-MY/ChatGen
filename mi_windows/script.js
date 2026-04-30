// --- Variables y Estado ---
let isStartMenuOpen = false;
let zIndexCounter = 100;
let openWindows = {}; 

// --- Inicialización del Reloj ---
function updateClock() {
    const now = new Date();
    
    // Windows 11 format (14:30 o 2:30 PM dependiendo de conf, pero usaremos 12h)
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'p. m.' : 'a. m.';
    hours = hours % 12;
    hours = hours ? hours : 12; 
    minutes = minutes < 10 ? '0' + minutes : minutes;
    document.getElementById('time').innerText = `${hours}:${minutes} ${ampm}`;

    // Fecha: ej: 24/04/2026
    let day = now.getDate();
    let month = now.getMonth() + 1;
    let year = now.getFullYear();
    day = day < 10 ? '0' + day : day;
    month = month < 10 ? '0' + month : month;
    document.getElementById('date').innerText = `${day}/${month}/${year}`;
}
setInterval(updateClock, 1000);
updateClock(); 

// --- Menú de Inicio ---
const startBtn = document.getElementById('start-btn');
const startMenu = document.getElementById('start-menu');

startBtn.addEventListener('click', (e) => {
    e.stopPropagation(); 
    toggleStartMenu();
});

function toggleStartMenu() {
    isStartMenuOpen = !isStartMenuOpen;
    if (isStartMenuOpen) {
        startMenu.classList.add('show');
    } else {
        startMenu.classList.remove('show');
    }
}

// Clic fuera del inicio lo cierra
document.getElementById('desktop').addEventListener('mousedown', () => {
    if (isStartMenuOpen) {
        toggleStartMenu();
    }
});

// --- Gestor de Ventanas y Apps ---

// Iconos por defecto dependiendo del id de la app
const appIcons = {
    'edge': 'https://img.icons8.com/color/48/000000/ms-edge-new.png',
    'notepad': 'https://img.icons8.com/color/48/000000/notepad.png',
    'calc': 'https://img.icons8.com/color/48/000000/calculator--v1.png',
    'explorer': 'https://img.icons8.com/fluency/48/000000/file-explorer.png',
    'settings': 'https://img.icons8.com/color/48/000000/settings--v1.png'
};

function getAppContent(appId) {
    if (appId === 'edge') {
        return `<iframe src="https://bing.com" class="app-iframe"></iframe>`;
    }
    if (appId === 'notepad') {
        return `
        <div class="notepad-app">
            <div class="notepad-menu">
                <span>Archivo</span>
                <span>Edición</span>
                <span>Ver</span>
            </div>
            <textarea class="notepad-textarea" spellcheck="false"></textarea>
        </div>`;
    }
    if (appId === 'calc') {
        return `
        <div class="calc-container">
            <div class="calc-display">0</div>
            <div class="calc-buttons">
                <button>%</button><button>CE</button><button>C</button><button>⌫</button>
                <button>1/x</button><button>x²</button><button>√x</button><button>÷</button>
                <button class="num">7</button><button class="num">8</button><button class="num">9</button><button>×</button>
                <button class="num">4</button><button class="num">5</button><button class="num">6</button><button>-</button>
                <button class="num">1</button><button class="num">2</button><button class="num">3</button><button>+</button>
                <button>+/-</button><button class="num">0</button><button>.</button><button class="primary">=</button>
            </div>
        </div>`;
    }
    if (appId === 'explorer') {
        return `
        <div style="display:flex; height:100%; background:#191919;">
            <div style="width:200px; border-right:1px solid rgba(255,255,255,0.1); padding:10px;">
                <p style="padding:10px; font-size:13px; cursor:pointer;"><i class='bx bx-desktop'></i> Este equipo</p>
                <p style="padding:10px; font-size:13px; cursor:pointer;"><i class='bx bx-file'></i> Documentos</p>
                <p style="padding:10px; font-size:13px; cursor:pointer;"><i class='bx bx-download'></i> Descargas</p>
            </div>
            <div style="flex-grow:1; padding:20px;">
                <h2 style="font-weight:400; font-size:24px; margin-bottom:20px;">Acceso rápido</h2>
                <div style="display:flex; gap:20px;">
                    <div style="text-align:center;"><img src="https://img.icons8.com/color/48/000000/folder-invoices--v1.png"><br><span style="font-size:12px;">Archivos</span></div>
                </div>
            </div>
        </div>
        `;
    }
    
    // Fallback genérico
    return `<div style="padding: 20px;">Abriendo ${appId}...</div>`;
}

function openApp(appName, _legacyIcon, appId) {
    if (isStartMenuOpen) toggleStartMenu();

    const winId = 'win-' + Date.now();
    zIndexCounter++;

    const defaultIcon = appIcons[appId] || 'https://img.icons8.com/color/48/000000/application-window.png';

    const win = document.createElement('div');
    win.className = 'window';
    win.id = winId;
    win.style.zIndex = zIndexCounter;

    win.innerHTML = `
        <div class="window-header">
            <div class="window-title">
                <img src="${defaultIcon}">
                <span>${appName}</span>
            </div>
            <div class="window-controls">
                <div class="win-btn minimize" onclick="minimizeWindow('${winId}')"><i class='bx bx-minus'></i></div>
                <div class="win-btn maximize" onclick="maximizeWindow('${winId}')"><i class='bx bx-stop'></i></div>
                <div class="win-btn close" onclick="closeWindow('${winId}')"><i class='bx bx-x'></i></div>
            </div>
        </div>
        <div class="window-content">
            ${getAppContent(appId)}
        </div>
    `;

    document.getElementById('windows-container').appendChild(win);
    openWindows[winId] = win;

    // Foco z-index
    win.addEventListener('mousedown', () => bringToFront(win));

    // Arrastrable
    const header = win.querySelector('.window-header');
    makeWindowDraggable(win, header);

    // Añadir icono interactivo a barra de tareas
    addTaskbarAppItem(winId, defaultIcon, appName);
}

function bringToFront(winElement) {
    zIndexCounter++;
    winElement.style.zIndex = zIndexCounter;
}

function closeWindow(winId) {
    const win = document.getElementById(winId);
    if (win) {
        win.style.opacity = '0';
        win.style.transform = 'scale(0.98)';
        setTimeout(() => {
            win.remove();
            delete openWindows[winId];
            const tbItem = document.getElementById('tb-' + winId);
            if(tbItem) tbItem.remove();
        }, 150); // css transition timing
    }
}

function maximizeWindow(winId) {
    const win = document.getElementById(winId);
    if (win) {
        win.classList.toggle('fullscreen');
        const icon = win.querySelector('.maximize i');
        if (win.classList.contains('fullscreen')) {
            icon.className = 'bx bx-windows'; 
        } else {
            icon.className = 'bx bx-stop'; 
        }
    }
}

function minimizeWindow(winId) {
    const win = document.getElementById(winId);
    if (win) {
        win.classList.add('minimized');
        const tbItem = document.getElementById('tb-' + winId);
        if(tbItem) tbItem.classList.remove('active');
    }
}

function restoreWindow(winId) {
    const win = document.getElementById(winId);
    if (win) {
        win.classList.remove('minimized');
        bringToFront(win);
        const tbItem = document.getElementById('tb-' + winId);
        if(tbItem) tbItem.classList.add('active');
    }
}

function addTaskbarAppItem(winId, imgUrl, appName) {
    const appsContainer = document.getElementById('taskbar-apps');
    const btn = document.createElement('div');
    btn.className = 'taskbar-icon active';
    btn.id = 'tb-' + winId;
    btn.title = appName;
    btn.innerHTML = `<img src="${imgUrl}" width="24" height="24">`;
    
    // Manejar interacción taskbar logic
    btn.onclick = () => {
        const win = document.getElementById(winId);
        if(!win) return;
        
        // Si la ventana está minimizada, la restauramos
        if(win.classList.contains('minimized')) {
            restoreWindow(winId);
        } else {
            // Si no está minimizada...
            // ¿Está frente a todo? si lo está, la minimizamos
            if (parseInt(win.style.zIndex) === zIndexCounter) {
                minimizeWindow(winId);
            } else {
                // Si no está al frente, la traemos
                bringToFront(win);
            }
        }
    };
    
    appsContainer.appendChild(btn);
}

// --- Drag and Drop Windows ---
function makeWindowDraggable(winElement, headerElement) {
    let isDragging = false;
    let initialX, initialY, startLeft, startTop;

    headerElement.addEventListener('mousedown', dragStart);

    function dragStart(e) {
        if (e.target.closest('.window-controls')) return;
        if (winElement.classList.contains('fullscreen')) return;

        isDragging = true;
        initialX = e.clientX;
        initialY = e.clientY;
        
        const rect = winElement.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;

        document.addEventListener('mousemove', dragMove);
        document.addEventListener('mouseup', dragEnd);
        
        bringToFront(winElement);
    }

    function dragMove(e) {
        if (!isDragging) return;
        e.preventDefault();

        // Al mover, opacidad ligeramente menor a lo windows antiguo? (Opcional, omitido para Win11)
        
        const deltaX = e.clientX - initialX;
        const deltaY = e.clientY - initialY;

        let newLeft = startLeft + deltaX;
        let newTop = startTop + deltaY;

        // Limite superior
        if (newTop < 0) newTop = 0;

        winElement.style.left = newLeft + 'px';
        winElement.style.top = newTop + 'px';
    }

    function dragEnd() {
        isDragging = false;
        document.removeEventListener('mousemove', dragMove);
        document.removeEventListener('mouseup', dragEnd);
    }
}

// Mostrar escritorio function
document.getElementById('show-desktop').addEventListener('click', () => {
    Object.keys(openWindows).forEach(winId => {
        minimizeWindow(winId);
    });
});
