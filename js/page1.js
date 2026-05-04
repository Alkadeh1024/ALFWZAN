/* page1.js — صفحة الإنجازات */
(async function () {
  const data = await window.AlFawzan.loadData();
  const gallery = document.getElementById('gallery');
  const empty = document.getElementById('emptyState');
  const items = data.achievements || [];

  const CATEGORIES = {
    all: 'الكل',
    honors: 'تكريم',
    certificates: 'شهادة',
    trips: 'رحلة',
    competitions: 'مسابقة'
  };

  let activeFilter = 'all';

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function render() {
    const filtered = activeFilter === 'all' ? items : items.filter(i => i.category === activeFilter);
    if (filtered.length === 0) {
      gallery.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    gallery.innerHTML = filtered.map(item => `
      <article class="gallery-item" data-id="${item.id}" data-testid="achievement-card">
        <div class="thumb"><img src="${item.src}" alt="${escapeHtml(item.title || '')}" loading="lazy" /></div>
        <div class="meta">
          ${item.category ? `<span class="cat">${CATEGORIES[item.category] || item.category}</span>` : ''}
          ${item.title ? `<h3>${escapeHtml(item.title)}</h3>` : ''}
          ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
        </div>
      </article>
    `).join('');
  }

  // فلاتر
  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      render();
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbDesc = document.getElementById('lightboxDesc');
  const lbClose = document.getElementById('lightboxClose');

  gallery.addEventListener('click', (e) => {
    const card = e.target.closest('.gallery-item');
    if (!card) return;
    const id = card.getAttribute('data-id');
    const item = items.find(x => x.id === id);
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.title || '';
    lbTitle.textContent = item.title || '';
    lbDesc.textContent = item.description || '';
    lightbox.hidden = false;
  });
  lbClose.addEventListener('click', () => { lightbox.hidden = true; });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.hidden = true; });

  render();
})();
