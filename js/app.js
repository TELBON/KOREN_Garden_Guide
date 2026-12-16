// Основная интерактивная логика сайта «КОРЕНЬ»

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileDrawer();
  initScrollReveal();
  initCatalogPage();
  initBedPage();
  initAboutBuilderPage();
  initContactsPage();
});

/* ---------------------------------------------------------
   1. ПЕРЕКЛЮЧЕНИЕ СВЕТЛОЙ И ТЁМНОЙ ТЕМЫ (localStorage)
   --------------------------------------------------------- */
function initTheme() {
  const saved = localStorage.getItem('koren-theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  const toggleBtns = document.querySelectorAll('[data-theme-toggle]');
  updateThemeIcons();

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('koren-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('koren-theme', 'dark');
      }
      updateThemeIcons();
    });
  });
}

function updateThemeIcons() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const moonIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const sunIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.innerHTML = isDark ? sunIcon : moonIcon;
    btn.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
  });
}

/* ---------------------------------------------------------
   2. МОБИЛЬНОЕ ВЫДВИЖНОЕ МЕНЮ (макет S04)
   --------------------------------------------------------- */
function initMobileDrawer() {
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('mobileBackdrop');

  if (!openBtn || !drawer || !backdrop) return;

  const openMenu = () => {
    drawer.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  backdrop.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu();
    }
  });
}

/* ---------------------------------------------------------
   3. ПЛАВНОЕ ПОЯВЛЕНИЕ ЭЛЕМЕНТОВ ПРИ ПРОКРУТКЕ
   --------------------------------------------------------- */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  elements.forEach(el => observer.observe(el));
}

/* ---------------------------------------------------------
   4. СТРАНИЦА «КАТАЛОГ КУЛЬТУР» (catalog.html)
      Поиск, чипы категорий, кастомный дропдаун сезона,
      сортировка и модальное окно карточки (S01, S03)
   --------------------------------------------------------- */
function initCatalogPage() {
  const grid = document.getElementById('catalogGrid');
  if (!grid || typeof CROPS_DATA === 'undefined') return;

  const searchInput = document.getElementById('cropSearch');
  const catChips = document.querySelectorAll('[data-category]');
  const seasonBtn = document.getElementById('seasonDropdownBtn');
  const seasonMenu = document.getElementById('seasonDropdownMenu');
  const seasonOptions = document.querySelectorAll('[data-season-val]');
  const countEl = document.getElementById('catalogCount');
  const sortSelect = document.getElementById('catalogSort');

  // Модальное окно карточки
  const modalBackdrop = document.getElementById('cropModalBackdrop');
  const modalCloseBtn = document.getElementById('cropModalClose');
  const modalBody = document.getElementById('cropModalBody');

  let state = {
    category: 'all',
    season: 'all',
    search: '',
    sort: 'default'
  };

  function pluralCrops(n) {
    if (n % 10 === 1 && n % 100 !== 11) return `${n} культура`;
    if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return `${n} культуры`;
    return `${n} культур`;
  }

  function renderCards() {
    let items = CROPS_DATA.filter(crop => {
      const matchCat = state.category === 'all' || crop.category === state.category;
      const matchSeason = state.season === 'all' || crop.season === state.season;
      const q = state.search.trim().toLowerCase();
      const matchSearch = !q || crop.name.toLowerCase().includes(q) || crop.bestMate.toLowerCase().includes(q);
      return matchCat && matchSeason && matchSearch;
    });

    if (state.sort === 'alpha') {
      items = [...items].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    } else if (state.sort === 'season') {
      const order = { 'Весна': 1, 'Лето': 2, 'Осень': 3 };
      items = [...items].sort((a, b) => (order[a.season] || 9) - (order[b.season] || 9));
    }

    countEl.textContent = pluralCrops(items.length);

    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>По вашему запросу ничего не найдено.</p>
          <button type="button" class="btn btn-secondary" id="resetFiltersBtn">Сбросить фильтры</button>
        </div>
      `;
      document.getElementById('resetFiltersBtn').addEventListener('click', () => {
        state = { category: 'all', season: 'all', search: '', sort: 'default' };
        searchInput.value = '';
        sortSelect.value = 'default';
        catChips.forEach(c => c.classList.toggle('active', c.dataset.category === 'all'));
        seasonBtn.innerHTML = `Сезон <span>⌄</span>`;
        seasonBtn.classList.remove('has-value');
        seasonOptions.forEach(o => o.classList.toggle('selected', o.dataset.seasonVal === 'all'));
        renderCards();
      });
      return;
    }

    grid.innerHTML = items.map(crop => `
      <article class="crop-card interactive-card" data-crop-id="${crop.id}" tabindex="0" role="button" aria-label="Открыть карточку: ${crop.name}">
        <div class="crop-thumb ${crop.bgClass}">${crop.icon}</div>
        <div class="crop-tags">
          <span class="crop-cat">${crop.category}</span>
          <span class="crop-season">${crop.season}</span>
        </div>
        <h3>${crop.name}</h3>
        <p class="crop-mate">Хороший сосед: ${crop.bestMate}</p>
        <span class="card-link">Открыть карточку ↗</span>
      </article>
    `).join('');

    grid.querySelectorAll('.crop-card').forEach(card => {
      const open = () => openCropModal(card.dataset.cropId);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openCropModal(cropId) {
    const idx = CROPS_DATA.findIndex(c => c.id === cropId);
    if (idx === -1) return;
    const crop = CROPS_DATA[idx];
    const num = String(idx + 1).padStart(2, '0');

    modalBody.innerHTML = `
      <span class="eyebrow">БОТАНИЧЕСКИЙ АТЛАС / ${num}</span>
      <h2 class="modal-title" id="cropModalTitle">${crop.name}</h2>
      <div class="modal-summary">
        <strong>${crop.category} / ${crop.season} / ${crop.sun}</strong>
        <p>${crop.summary}</p>
      </div>
      <h3 class="modal-subtitle">Совместимость соседей</h3>
      <div class="compat-list">
        ${crop.neighbors.map(n => `
          <div class="compat-item ${n.type}">
            <strong>${n.name} · ${n.status}</strong>
            <span>${n.note}</span>
          </div>
        `).join('')}
      </div>
      <h3 class="modal-subtitle">Посадка и уход</h3>
      <p style="font-size: 14px; color: var(--text-secondary); margin: 0 0 20px;">${crop.care}</p>
      <a href="about.html?crop=${crop.id}" class="btn btn-primary">Подобрать соседей →</a>
    `;

    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCropModal() {
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  catChips.forEach(chip => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      catChips.forEach(c => c.classList.toggle('active', c === chip));
      renderCards();
    });
  });

  if (seasonBtn && seasonMenu) {
    seasonBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      seasonMenu.classList.toggle('open');
    });

    seasonOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        const val = opt.dataset.seasonVal;
        state.season = val;
        seasonOptions.forEach(o => o.classList.toggle('selected', o === opt));
        if (val === 'all') {
          seasonBtn.innerHTML = `Сезон <span>⌄</span>`;
          seasonBtn.classList.remove('has-value');
        } else {
          seasonBtn.innerHTML = `${val} <span>⌄</span>`;
          seasonBtn.classList.add('has-value');
        }
        seasonMenu.classList.remove('open');
        renderCards();
      });
    });

    document.addEventListener('click', (e) => {
      if (!seasonMenu.contains(e.target) && e.target !== seasonBtn) {
        seasonMenu.classList.remove('open');
      }
    });
  }

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderCards();
  });

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    renderCards();
  });

  modalCloseBtn.addEventListener('click', closeCropModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeCropModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
      closeCropModal();
    }
  });

  renderCards();
}

/* ---------------------------------------------------------
   5. СТРАНИЦА «КАЛЬКУЛЯТОР И КАЛЕНДАРЬ» (bed.html)
      Расчёт посадки, переключение 12 месяцев, галерея схем (S02)
   --------------------------------------------------------- */
function initBedPage() {
  const calcForm = document.getElementById('plantingCalcForm');
  if (!calcForm || typeof CROPS_DATA === 'undefined') return;

  const cropSelect = document.getElementById('calcCropSelect');
  const lengthInput = document.getElementById('calcLength');
  const widthInput = document.getElementById('calcWidth');

  const resEyebrow = document.getElementById('calcResEyebrow');
  const resCount = document.getElementById('calcResCount');
  const resSub = document.getElementById('calcResSub');
  const resDiagram = document.getElementById('calcResDiagram');
  const resNote = document.getElementById('calcResNote');

  // Заполняем селект культур
  cropSelect.innerHTML = CROPS_DATA.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

  function pluralPlants(n) {
    if (n % 10 === 1 && n % 100 !== 11) return `${n} растение`;
    if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return `${n} растения`;
    return `${n} растений`;
  }

  function calculatePlanting() {
    const crop = CROPS_DATA.find(c => c.id === cropSelect.value) || CROPS_DATA[0];
    const lenM = Math.max(0.5, parseFloat(String(lengthInput.value).replace(',', '.')) || 3);
    const widM = Math.max(0.3, parseFloat(String(widthInput.value).replace(',', '.')) || 1.2);

    const lenCm = lenM * 100;
    const widCm = widM * 100;

    const rows = Math.max(1, Math.floor(widCm / crop.rowSpacingCm));
    const perRow = Math.max(1, Math.floor(lenCm / crop.stepCm));
    const total = rows * perRow;
    const seedsReserve = Math.ceil(total * 1.15);

    resEyebrow.textContent = `РЕЗУЛЬТАТ / ${crop.name.toUpperCase()}`;
    resCount.textContent = pluralPlants(total);
    resSub.textContent = `${rows} ${rows === 1 ? 'ряд' : rows < 5 ? 'ряда' : 'рядов'} по ${perRow} · шаг ${crop.stepCm} см · междурядье ${crop.rowSpacingCm} см`;

    const visibleRows = Math.min(rows, 4);
    const visibleCols = Math.min(perRow, 10);
    let rowsHtml = '';
    for (let r = 0; r < visibleRows; r++) {
      let dots = '';
      for (let c = 0; c < visibleCols; c++) {
        dots += `<span class="plant-dot"></span>`;
      }
      rowsHtml += `<div class="bed-row-dots">${dots}</div>`;
    }
    resDiagram.innerHTML = rowsHtml;
    resNote.textContent = `${total} саженцев или ${seedsReserve} семян с запасом.`;
  }

  calcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    calculatePlanting();
  });

  cropSelect.addEventListener('change', calculatePlanting);
  calculatePlanting();

  // Календарь работ по месяцам
  const monthsBar = document.getElementById('monthsBar');
  const calTitle = document.getElementById('calendarTitle');
  const calList = document.getElementById('calendarTaskList');

  if (monthsBar && typeof CALENDAR_DATA !== 'undefined') {
    const monthKeys = Object.keys(CALENDAR_DATA);
    monthsBar.innerHTML = monthKeys.map(m => `
      <button type="button" class="month-pill ${m === 'Май' ? 'active' : ''}" data-month="${m}">${m}</button>
    `).join('');

    function renderMonth(monthKey) {
      const entry = CALENDAR_DATA[monthKey];
      if (!entry) return;
      calTitle.textContent = entry.title;
      calList.innerHTML = entry.tasks.map(t => `
        <li class="task-item">
          <span class="task-date">${t.date}</span>
          <span>${t.text}</span>
        </li>
      `).join('');
    }

    monthsBar.querySelectorAll('.month-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        monthsBar.querySelectorAll('.month-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderMonth(btn.dataset.month);
      });
    });

    renderMonth('Май');
  }

  // Галерея схем + Лайтбокс (макет S02)
  const schemesGrid = document.getElementById('schemesGrid');
  const schemeModal = document.getElementById('schemeModalBackdrop');
  const schemeClose = document.getElementById('schemeModalClose');
  const schemeBody = document.getElementById('schemeModalBody');
  let currentSchemeIdx = 0;

  if (schemesGrid && typeof SCHEMES_DATA !== 'undefined') {
    function buildSchemePreviewHtml(scheme) {
      return scheme.rows.map((r) => {
        let dots = '';
        for (let i = 0; i < r.count; i++) {
          let cls = 'plant-dot';
          if (r.color === 'companion') cls += ' companion';
          if (r.color === 'mixed-1' && i % 2 === 0) cls += ' companion';
          if (r.color === 'mixed-2' && i % 2 === 1) cls += ' companion';
          dots += `<span class="${cls}"></span>`;
        }
        return `<div class="bed-row-dots">${dots}</div>`;
      }).join('');
    }

    schemesGrid.innerHTML = SCHEMES_DATA.map((s, idx) => `
      <article class="scheme-card interactive-card" data-scheme-idx="${idx}" tabindex="0" role="button">
        <div class="scheme-preview">${buildSchemePreviewHtml(s)}</div>
        <h3>${s.title}</h3>
        <span class="card-link">Открыть схему ↗</span>
      </article>
    `).join('');

    function openSchemeModal(idx) {
      currentSchemeIdx = (idx + SCHEMES_DATA.length) % SCHEMES_DATA.length;
      const s = SCHEMES_DATA[currentSchemeIdx];
      const num = String(currentSchemeIdx + 1).padStart(2, '0');
      const total = String(SCHEMES_DATA.length).padStart(2, '0');

      const detailRows = s.rows.map(r => {
        let dots = '';
        for (let i = 0; i < r.count; i++) {
          let cls = 'plant-dot';
          if (r.color === 'companion') cls += ' companion';
          if (r.color === 'mixed-1' && i % 2 === 0) cls += ' companion';
          if (r.color === 'mixed-2' && i % 2 === 1) cls += ' companion';
          dots += `<span class="${cls}" style="width:14px;height:14px;"></span>`;
        }
        return `
          <div style="margin-bottom:10px;">
            <div style="font-size:12.5px;font-weight:600;margin-bottom:6px;">${r.label}</div>
            <div class="bed-row-dots" style="padding:8px 12px;">${dots}</div>
          </div>
        `;
      }).join('');

      schemeBody.innerHTML = `
        <span class="eyebrow">ГАЛЕРЕЯ / ${num} ИЗ ${total}</span>
        <h2 class="modal-title">${s.title}</h2>
        <p style="font-size:13.5px;color:var(--text-secondary);margin:0 0 16px;">${s.subtitle}</p>
        <div class="scheme-preview" style="padding:18px;">${detailRows}</div>
        <p style="font-size:13.5px;color:var(--text-secondary);margin:0;">${s.note}</p>
        <div class="modal-nav-row">
          <button type="button" class="btn btn-soft" id="schemePrevBtn">← Назад</button>
          <button type="button" class="btn btn-primary" id="schemeNextBtn">Вперёд →</button>
        </div>
      `;

      document.getElementById('schemePrevBtn').addEventListener('click', () => openSchemeModal(currentSchemeIdx - 1));
      document.getElementById('schemeNextBtn').addEventListener('click', () => openSchemeModal(currentSchemeIdx + 1));

      schemeModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeSchemeModal() {
      schemeModal.classList.remove('open');
      document.body.style.overflow = '';
    }

    schemesGrid.querySelectorAll('.scheme-card').forEach(card => {
      const idx = parseInt(card.dataset.schemeIdx, 10);
      card.addEventListener('click', () => openSchemeModal(idx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSchemeModal(idx);
        }
      });
    });

    schemeClose.addEventListener('click', closeSchemeModal);
    schemeModal.addEventListener('click', (e) => {
      if (e.target === schemeModal) closeSchemeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!schemeModal.classList.contains('open')) return;
      if (e.key === 'Escape') closeSchemeModal();
      if (e.key === 'ArrowLeft') openSchemeModal(currentSchemeIdx - 1);
      if (e.key === 'ArrowRight') openSchemeModal(currentSchemeIdx + 1);
    });
  }
}

/* ---------------------------------------------------------
   6. СТРАНИЦА «О ПРОЕКТЕ И КОНСТРУКТОР» (about.html)
      Авторская фишка: интерактивный конструктор грядки и соседей
   --------------------------------------------------------- */
function initAboutBuilderPage() {
  const mainCropSelect = document.getElementById('builderMainCrop');
  if (!mainCropSelect || typeof CROPS_DATA === 'undefined') return;

  const neighborSelect = document.getElementById('builderNeighborCrop');
  const bedVisual = document.getElementById('builderBedVisual');
  const addBtn = document.getElementById('builderAddBtn');
  const resetBtn = document.getElementById('builderResetBtn');
  const compatList = document.getElementById('builderCompatList');
  const careTitle = document.getElementById('builderCareTitle');
  const careCards = document.getElementById('builderCareCards');

  // Поддержка перехода из карточки каталога (?crop=...)
  const urlParams = new URLSearchParams(window.location.search);
  const preselected = urlParams.get('crop');

  mainCropSelect.innerHTML = CROPS_DATA.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  if (preselected && CROPS_DATA.some(c => c.id === preselected)) {
    mainCropSelect.value = preselected;
  }

  let addedCompanions = [];

  function populateNeighbors() {
    const mainCrop = CROPS_DATA.find(c => c.id === mainCropSelect.value) || CROPS_DATA[0];
    neighborSelect.innerHTML = mainCrop.neighbors.map(n => `<option value="${n.name}">${n.name}</option>`).join('');
  }

  function renderBuilder() {
    const mainCrop = CROPS_DATA.find(c => c.id === mainCropSelect.value) || CROPS_DATA[0];

    // Обновляем список совместимости (блок 02 / Совместимость)
    compatList.innerHTML = mainCrop.neighbors.map(n => `
      <div class="compat-item ${n.type}">
        <strong>${n.name} · ${n.status}</strong>
        <span>${n.note}</span>
      </div>
    `).join('');

    // Визуальная грядка 3 ряда по 6 лунок
    const pattern = [
      [0, 1, 1, 1, 0, 1],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 0, 1, 1, 1]
    ];

    bedVisual.innerHTML = pattern.map((row) => {
      const dots = row.map((cell) => {
        const isCompanionSlot = cell === 1;
        const highlighted = addedCompanions.length > 0 && isCompanionSlot;
        return `<span class="plant-dot ${isCompanionSlot ? 'companion' : ''}" style="${highlighted ? 'transform: scale(1.25);' : ''}"></span>`;
      }).join('');
      return `<div class="bed-row-dots">${dots}</div>`;
    }).join('');

    // Блок «Уход за [культурой]»
    const genitiveMap = {
      'Томат': 'томатом',
      'Базилик': 'базиликом',
      'Морковь': 'морковью',
      'Клубника': 'клубникой',
      'Редис': 'редисом',
      'Листовой салат': 'листовым салатом'
    };
    careTitle.textContent = `Уход за ${genitiveMap[mainCrop.name] || mainCrop.name.toLowerCase()}`;

    careCards.innerHTML = `
      <div class="care-card">
        <h4>Почва</h4>
        <p>${mainCrop.careCards.soil}</p>
      </div>
      <div class="care-card">
        <h4>Полив</h4>
        <p>${mainCrop.careCards.water}</p>
      </div>
      <div class="care-card">
        <h4>Подкормки</h4>
        <p>${mainCrop.careCards.feed}</p>
      </div>
    `;
  }

  mainCropSelect.addEventListener('change', () => {
    addedCompanions = [];
    populateNeighbors();
    renderBuilder();
  });

  addBtn.addEventListener('click', () => {
    const selectedNeighbor = neighborSelect.value;
    if (!addedCompanions.includes(selectedNeighbor)) {
      addedCompanions.push(selectedNeighbor);
    }
    renderBuilder();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      addedCompanions = [];
      renderBuilder();
    });
  }

  populateNeighbors();
  renderBuilder();
}

/* ---------------------------------------------------------
   7. СТРАНИЦА «КОНТАКТЫ» (contacts.html)
      Проверка полей формы (S05) и экран подтверждения (S06)
   --------------------------------------------------------- */
function initContactsPage() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const alertBox = document.getElementById('formAlert');
  const successBox = document.getElementById('formSuccess');
  const successTitle = document.getElementById('successTitle');
  const writeAgainBtn = document.getElementById('writeAgainBtn');

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const topicSelect = document.getElementById('contactTopic');
  const msgInput = document.getElementById('contactMessage');
  const agreeCheck = document.getElementById('contactAgree');

  function setFieldError(inputEl, hasError) {
    const group = inputEl.closest('.field-group');
    if (group) {
      group.classList.toggle('has-error', hasError);
    }
  }

  function validateEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameOk = nameInput.value.trim().length >= 2;
    const emailOk = validateEmail(emailInput.value);
    const topicOk = topicSelect.value !== '';
    const msgOk = msgInput.value.trim().length >= 5;
    const agreeOk = agreeCheck.checked;

    setFieldError(nameInput, !nameOk);
    setFieldError(emailInput, !emailOk);
    setFieldError(topicSelect, !topicOk);
    setFieldError(msgInput, !msgOk);
    setFieldError(agreeCheck, !agreeOk);

    const allValid = nameOk && emailOk && topicOk && msgOk && agreeOk;

    if (!allValid) {
      alertBox.classList.add('visible');
      return;
    }

    alertBox.classList.remove('visible');
    const cleanName = nameInput.value.trim();
    successTitle.textContent = `Спасибо, ${cleanName}!`;
    form.style.display = 'none';
    successBox.classList.add('visible');
  });

  if (writeAgainBtn) {
    writeAgainBtn.addEventListener('click', () => {
      form.reset();
      form.querySelectorAll('.has-error').forEach(g => g.classList.remove('has-error'));
      alertBox.classList.remove('visible');
      successBox.classList.remove('visible');
      form.style.display = 'block';
    });
  }
}
