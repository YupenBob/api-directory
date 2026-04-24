(function() {
  const ICONS = {
    weather: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
    ip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    exchange: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    domain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27,6.96 12,12.01 20.73,6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    dns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    url: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    random: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="2"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="16" cy="8" r="1.5" fill="currentColor"/><circle cx="8" cy="16" r="1.5" fill="currentColor"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    dev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16,18 22,12 16,6"/><polyline points="8,6 2,12 8,18"/><line x1="12" y1="2" x2="12" y2="22"/></svg>'
  };

  // ===== Hash Routing =====
  const VALID_CATEGORIES = ['weather', 'ip', 'exchange', 'domain', 'dns', 'url', 'random', 'dev'];

  function getCategoryFromHash() {
    const hash = window.location.hash;
    const match = hash.match(/^#\/category\/(\w+)$/);
    if (match && VALID_CATEGORIES.includes(match[1])) {
      return match[1];
    }
    return 'all';
  }

  function syncChipUI(category) {
    document.querySelectorAll('#categoryFilters .chip').forEach(c => {
      c.classList.toggle('active', c.dataset.filter === category);
    });
  }

  let currentCategory = 'all';
  let currentAuth = 'all';
  let currentSort = 'popular';
  let searchQuery = '';
  let expandedId = null;

  // Init from hash
  currentCategory = getCategoryFromHash();

  function getCategoryIcon(icon, color) {
    return '<div class="api-icon ' + color + '">' + ICONS[icon] + '</div>';
  }

  function getBadges(api) {
    let html = '<div class="api-badges">';
    html += '<span class="badge badge-' + api.method.toLowerCase() + '">' + api.method + '</span>';
    html += '<span class="badge badge-' + api.auth + '">' + api.authLabel + '</span>';
    html += '</div>';
    return html;
  }

  function renderParams(params) {
    return params.map(p => '<span class="meta-tag">' + p + '</span>').join('');
  }

  function renderCard(api) {
    const isExpanded = expandedId === api.id;
    const expandedClass = isExpanded ? ' expanded' : '';
    const detailDisplay = isExpanded ? 'display:block' : '';
    
    let responseHtml = '';
    if (api.response && api.response.startsWith('{')) {
      try {
        responseHtml = '<pre>' + JSON.stringify(JSON.parse(api.response), null, 2) + '</pre>';
      } catch {
        responseHtml = '<pre>' + api.response + '</pre>';
      }
    } else {
      responseHtml = '<pre>' + api.response + '</pre>';
    }

    return '<div class="api-card' + expandedClass + '" data-id="' + api.id + '" onclick="toggleCard(' + api.id + ')">' +
      '<div class="api-card-header">' +
        '<div class="api-card-title">' +
          getCategoryIcon(api.icon, api.color) +
          '<div><div class="api-name">' + api.name + '</div><div class="api-name-en">' + api.nameEn + '</div></div>' +
        '</div>' +
        getBadges(api) +
      '</div>' +
      '<div class="api-category">' + ICONS[api.icon] + ' ' + api.categoryLabel + '</div>' +
      '<p class="api-desc">' + api.desc + '</p>' +
      '<div class="api-meta">' + renderParams(api.params) + '</div>' +
      '<div class="api-example">' +
        '<div class="api-example-label">Example Request</div>' +
        '<div class="api-example-url">' + api.example + '</div>' +
      '</div>' +
      '<div class="api-usecase"><strong>Use Case:</strong> ' + api.useCase + '</div>' +
      '<div class="api-card-footer">' +
        '<a href="' + api.officialUrl + '" target="_blank" rel="noopener" class="api-official" onclick="event.stopPropagation()">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>' +
          'Official Docs' +
        '</a>' +
        '<span class="api-expand">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="' + (isExpanded ? '18,15 12,9 6,15' : '6,9 12,15 18,9') + '"/></svg>' +
          (isExpanded ? '收起' : '详情') +
        '</span>' +
      '</div>' +
      '<div class="api-detail" style="' + detailDisplay + '">' +
        '<div class="api-detail-grid">' +
          '<div class="api-detail-section">' +
            '<div class="api-detail-label">认证方式</div>' +
            '<div class="api-detail-content"><code>' + api.authLabel + '</code></div>' +
          '</div>' +
          '<div class="api-detail-section">' +
            '<div class="api-detail-label">请求方法</div>' +
            '<div class="api-detail-content"><code>' + api.method + '</code></div>' +
          '</div>' +
          '<div class="api-detail-section api-response-section" style="grid-column:1/-1">' +
            '<div class="api-detail-label">示例响应</div>' +
            '<div class="api-response">' + responseHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<button class="api-close" onclick="event.stopPropagation(); collapseCard()">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
          '关闭' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function filterAndSort() {
    let filtered = APIS.filter(api => {
      if (currentCategory !== 'all' && api.category !== currentCategory) return false;
      if (currentAuth !== 'all') {
        if (currentAuth === 'free' && api.auth !== 'free') return false;
        if (currentAuth === 'key' && api.auth !== 'key') return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = api.name.toLowerCase().includes(q) || api.nameEn.toLowerCase().includes(q);
        const matchCategory = api.category.toLowerCase().includes(q) || api.categoryLabel.toLowerCase().includes(q);
        const matchUse = api.useCase.toLowerCase().includes(q) || api.desc.toLowerCase().includes(q);
        if (!matchName && !matchCategory && !matchUse) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (currentSort === 'popular') return b.popular - a.popular;
      if (currentSort === 'name') return a.name.localeCompare(b.name);
      if (currentSort === 'newest') return b.newest - a.newest;
      return 0;
    });

    return filtered;
  }

  function render() {
    const grid = document.getElementById('apiGrid');
    const noResults = document.getElementById('noResults');
    const filtered = filterAndSort();

    if (filtered.length === 0) {
      grid.innerHTML = '';
      noResults.style.display = 'block';
    } else {
      noResults.style.display = 'none';
      grid.innerHTML = filtered.map(api => renderCard(api)).join('');
    }
  }

  function updateStats() {
    document.getElementById('totalCount').textContent = APIS.length;
    document.getElementById('freeCount').textContent = APIS.filter(a => a.auth === 'free').length;
  }

  // Global functions for onclick handlers
  window.toggleCard = function(id) {
    expandedId = expandedId === id ? null : id;
    render();
  };

  window.collapseCard = function() {
    expandedId = null;
    render();
  };

  // Category filter
  document.getElementById('categoryFilters').addEventListener('click', function(e) {
    if (e.target.classList.contains('chip')) {
      document.querySelectorAll('#categoryFilters .chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.dataset.filter;
      expandedId = null;

      // Update hash
      if (currentCategory === 'all') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } else {
        history.replaceState(null, '', `#/category/${currentCategory}`);
      }

      render();
    }
  });

  // Auth filter
  document.getElementById('authFilters').addEventListener('click', function(e) {
    if (e.target.classList.contains('chip')) {
      document.querySelectorAll('#authFilters .chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      currentAuth = e.target.dataset.filter;
      expandedId = null;
      render();
    }
  });

  // Sort
  document.getElementById('sortSelect').addEventListener('change', function(e) {
    currentSort = e.target.value;
    expandedId = null;
    render();
  });

  // Search
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearch');
  
  searchInput.addEventListener('input', function() {
    searchQuery = this.value.trim();
    clearBtn.style.display = searchQuery ? 'flex' : 'none';
    expandedId = null;
    render();
  });

  clearBtn.addEventListener('click', function() {
    searchInput.value = '';
    searchQuery = '';
    clearBtn.style.display = 'none';
    expandedId = null;
    render();
    searchInput.focus();
  });

  // Hash change listener
  window.addEventListener('hashchange', () => {
    const cat = getCategoryFromHash();
    currentCategory = cat;
    syncChipUI(cat);
    expandedId = null;
    render();
  });

  // Init from hash
  syncChipUI(currentCategory);
  updateStats();
  render();
})();
