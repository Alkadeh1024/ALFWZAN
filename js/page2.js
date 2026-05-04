/* page2.js — صفحة الأنشطة + العداد التنازلي */
(async function () {
  const data = await window.AlFawzan.loadData();
  const upcomingGrid = document.getElementById('upcomingGrid');
  const currentGrid = document.getElementById('currentGrid');
  const upEmpty = document.getElementById('upcomingEmpty');
  const curEmpty = document.getElementById('currentEmpty');

  const upcoming = (data.activities && data.activities.upcoming) || [];
  const current = (data.activities && data.activities.current) || [];

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function fmtDate(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleString('ar-EG', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (_) { return iso; }
  }

  // Render current
  if (current.length === 0) {
    curEmpty.hidden = false;
  } else {
    curEmpty.hidden = true;
    currentGrid.innerHTML = current.map(act => `
      <article class="activity-card current" data-testid="current-activity-card">
        <span class="label">جارٍ الآن</span>
        <h3>${escapeHtml(act.title || '')}</h3>
        ${act.description ? `<p class="desc">${escapeHtml(act.description)}</p>` : ''}
        ${act.location ? `<div class="meta">📍 ${escapeHtml(act.location)}</div>` : ''}
      </article>
    `).join('');
  }

  // Render upcoming
  if (upcoming.length === 0) {
    upEmpty.hidden = false;
  } else {
    upEmpty.hidden = true;
    upcomingGrid.innerHTML = upcoming.map(act => `
      <article class="activity-card upcoming" data-id="${act.id}" data-datetime="${act.datetime || ''}" data-testid="upcoming-activity-card">
        <span class="label">قريباً</span>
        <h3>${escapeHtml(act.title || '')}</h3>
        ${act.description ? `<p class="desc">${escapeHtml(act.description)}</p>` : ''}
        ${act.datetime ? `<div class="meta">🗓️ ${fmtDate(act.datetime)}</div>` : ''}
        <div class="countdown" data-countdown="${act.datetime || ''}" data-testid="countdown">
          <div class="countdown-cell"><strong data-cd="d">--</strong><span>يوم</span></div>
          <div class="countdown-cell"><strong data-cd="h">--</strong><span>ساعة</span></div>
          <div class="countdown-cell"><strong data-cd="m">--</strong><span>دقيقة</span></div>
          <div class="countdown-cell"><strong data-cd="s">--</strong><span>ثانية</span></div>
        </div>
        ${act.location ? `<div class="meta">📍 ${escapeHtml(act.location)}</div>` : ''}
      </article>
    `).join('');
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function tickCountdowns() {
    document.querySelectorAll('.countdown').forEach(el => {
      const target = el.getAttribute('data-countdown');
      if (!target) return;
      const tDate = new Date(target).getTime();
      const now = Date.now();
      const diff = tDate - now;

      if (Number.isNaN(tDate)) return;
      const d = el.querySelector('[data-cd="d"]');
      const h = el.querySelector('[data-cd="h"]');
      const m = el.querySelector('[data-cd="m"]');
      const s = el.querySelector('[data-cd="s"]');

      if (diff <= 0) {
        el.classList.add('ended');
        d.textContent = '00'; h.textContent = '00'; m.textContent = '00'; s.textContent = '00';
        // غيّر اللصاقة إلى "بدأ"
        const card = el.closest('.activity-card');
        if (card) {
          const lbl = card.querySelector('.label');
          if (lbl && lbl.textContent !== 'بدأ النشاط') lbl.textContent = 'بدأ النشاط';
        }
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      d.textContent = pad(days);
      h.textContent = pad(hrs);
      m.textContent = pad(mins);
      s.textContent = pad(secs);
    });
  }
  tickCountdowns();
  setInterval(tickCountdowns, 1000);
})();
