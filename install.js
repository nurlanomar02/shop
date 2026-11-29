// Кнопка «Установить приложение» — подключается одной строкой: <script src="install.js"></script>
(function () {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return; // уже установлено

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const inApp = /WhatsApp|Instagram|FBAN|FBAV|Telegram/i.test(ua);
  let deferred = null;

  const css = document.createElement("style");
  css.textContent = `
  #pwa-btn{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;
    border:0;border-radius:24px;padding:12px 20px;font:600 15px system-ui,sans-serif;color:#fff;background:#111827;
    box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:none;align-items:center;gap:8px;white-space:nowrap}
  #pwa-btn .x{margin-left:6px;opacity:.6;font-size:18px;line-height:1}
  #pwa-modal{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:10000;display:none;align-items:flex-end;justify-content:center}
  #pwa-modal .card{background:#fff;color:#111827;width:100%;max-width:460px;border-radius:20px 20px 0 0;padding:20px 20px calc(24px + env(safe-area-inset-bottom));font:16px/1.5 system-ui,sans-serif}
  #pwa-modal h3{margin:0 0 12px;font-size:19px}
  #pwa-modal ol{margin:0 0 16px;padding-left:22px}
  #pwa-modal li{margin-bottom:8px}
  #pwa-modal b{background:#f3f4f6;padding:1px 6px;border-radius:6px}
  #pwa-modal button{width:100%;border:0;border-radius:12px;padding:13px;font:600 16px system-ui,sans-serif;background:#111827;color:#fff}`;
  document.head.appendChild(css);

  const btn = document.createElement("button");
  btn.id = "pwa-btn";
  btn.innerHTML = `📲 Установить приложение <span class="x" aria-label="Скрыть">×</span>`;
  const modal = document.createElement("div");
  modal.id = "pwa-modal";
  document.body.append(btn, modal);

  function steps() {
    if (inApp) return `<li>Нажмите <b>⋮</b> или <b>…</b> вверху справа</li><li>Выберите <b>Открыть в браузере</b></li><li>Там нажмите кнопку <b>📲 Установить приложение</b></li>`;
    if (isIOS) return `<li>Откройте сайт в <b>Safari</b></li><li>Нажмите <b>Поделиться</b> (квадрат со стрелкой ⬆️) внизу экрана</li><li>Выберите <b>На экран «Домой»</b></li><li>Нажмите <b>Добавить</b></li>`;
    return `<li>Нажмите меню <b>⋮</b> вверху справа в Chrome</li><li>Выберите <b>Добавить на главный экран</b> или <b>Установить приложение</b></li><li>Нажмите <b>Установить</b></li>`;
  }
  function showHelp() {
    modal.innerHTML = `<div class="card"><h3>Как установить на телефон</h3><ol>${steps()}</ol><button>Понятно</button></div>`;
    modal.style.display = "flex";
  }
  modal.onclick = e => { if (e.target === modal || e.target.tagName === "BUTTON") modal.style.display = "none"; };

  function hidden() { try { return localStorage.getItem("pwa-hide") === "1"; } catch { return false; } }
  function show() { if (!hidden()) btn.style.display = "inline-flex"; }

  btn.onclick = async e => {
    if (e.target.classList.contains("x")) {
      btn.style.display = "none";
      try { localStorage.setItem("pwa-hide", "1"); } catch {}
      return;
    }
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      if (outcome === "accepted") btn.style.display = "none";
    } else showHelp();
  };

  addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; show(); });
  addEventListener("appinstalled", () => { btn.style.display = "none"; });
  if (isIOS || isAndroid) setTimeout(show, 1500); // на телефонах показываем всегда (iPhone — с подсказкой)
})();
