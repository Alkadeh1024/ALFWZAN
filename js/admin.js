/* admin.js — لوحة المشرف
   - تسجيل دخول بحساب وكلمة مرور (مخزّنة هنا)
   - تعديل النصوص والصور
   - حفظ ونشر إلى GitHub عبر REST API
*/
(function () {
  // ====== بيانات الدخول ======
  const ADMIN_USER = 'alfwzan@admin';
  const ADMIN_PASS = 'Alfwzan1900';
  const SESSION_KEY = 'alfawzan_admin_session';
  const GIT_KEY = 'alfawzan_git_settings';
  const DRAFT_KEY = window.AlFawzan.LOCAL_DRAFT_KEY;

  // عناصر
  const loginSection = document.getElementById('loginSection');
  const dashboard = document.getElementById('dashboardSection');
  const loginForm = document.getElementById('loginForm');
  const loginErr = document.getElementById('loginError');
  const dashStatus = document.getElementById('dashStatus');

  let DATA = null;
  let activityCtx = { type: null, id: null }; // type: upcoming|current

  // ====== جلسة ======
  function isLogged() {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  }
  function setLogged(v) {
    if (v) sessionStorage.setItem(SESSION_KEY, '1');
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function showStatus(type, msg) {
    dashStatus.hidden = false;
    dashStatus.className = 'dash-status ' + type;
    dashStatus.textContent = msg;
    if (type === 'success') {
      setTimeout(() => { dashStatus.hidden = true; }, 4000);
    }
  }

  // ====== Login ======
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('loginUser').value.trim();
    const p = document.getElementById('loginPass').value;
    if (u === ADMIN_USER && p === ADMIN_PASS) {
      setLogged(true);
      loginErr.hidden = true;
      enterDashboard();
    } else {
      loginErr.hidden = false;
      loginErr.textContent = 'بيانات الدخول غير صحيحة. تأكّد من اسم المستخدم وكلمة المرور.';
    }
  });

  document.getElementById('btnLogout').addEventListener('click', () => {
    setLogged(false);
    location.reload();
  });

  // ====== فتح اللوحة ======
  async function enterDashboard() {
    loginSection.hidden = true;
    dashboard.hidden = false;
    DATA = await window.AlFawzan.loadData();
    bindInputs();
    renderAboutImages();
    renderAchievementsList();
    renderActivityList('upcoming');
    renderActivityList('current');
    setupTabs();
    setupActivityModal();
    setupGitModal();
    setupImageInputs();
  }

  // ====== Tabs ======
  function setupTabs() {
    document.querySelectorAll('.tab').forEach(t => {
      t.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        const panel = document.querySelector(`.tab-panel[data-panel="${t.getAttribute('data-tab')}"]`);
        if (panel) panel.classList.add('active');
      });
    });
  }

  // ====== ربط حقول الإدخال ======
  function bindInputs() {
    document.querySelectorAll('[data-bind]').forEach(input => {
      const path = input.getAttribute('data-bind');
      const val = window.AlFawzan.deepGet(DATA, path);
      if (val !== undefined) input.value = val;
      input.addEventListener('input', () => {
        window.AlFawzan.deepSet(DATA, path, input.value);
        saveDraft();
      });
    });
  }

  function saveDraft() {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(DATA));
  }

  // ====== صور لمحة عنا ======
  function renderAboutImages() {
    const list = document.getElementById('adminAboutList');
    const imgs = (DATA.about && DATA.about.images) || [];
    DATA.about = DATA.about || {};
    DATA.about.images = imgs;
    if (imgs.length === 0) {
      list.innerHTML = '<p class="muted small">لم تُضَف صور بعد. اضغط "إضافة صورة" أعلاه.</p>';
      return;
    }
    list.innerHTML = '';
    imgs.forEach((img, idx) => {
      const item = document.createElement('div');
      item.className = 'admin-item';
      item.innerHTML = `
        <div class="thumb"><img src="${img.src}" alt="" /></div>
        <div class="body">
          <input type="text" placeholder="وصف الصورة (يُعرض للزائر)" value="${(img.caption || '').replace(/"/g, '&quot;')}" data-testid="about-img-caption" />
        </div>
        <button class="btn btn-danger btn-sm" data-testid="btn-remove-about-img">حذف</button>
      `;
      const cap = item.querySelector('input');
      cap.addEventListener('input', () => { img.caption = cap.value; saveDraft(); });
      item.querySelector('button').addEventListener('click', () => {
        if (confirm('حذف الصورة؟')) {
          DATA.about.images.splice(idx, 1);
          saveDraft();
          renderAboutImages();
        }
      });
      list.appendChild(item);
    });
  }

  // ====== قائمة الإنجازات ======
  function renderAchievementsList() {
    const list = document.getElementById('adminAchList');
    DATA.achievements = DATA.achievements || [];
    if (DATA.achievements.length === 0) {
      list.innerHTML = '<p class="muted small">لم تُضَف إنجازات بعد. اضغط "إضافة صورة" أعلاه.</p>';
      return;
    }
    list.innerHTML = '';
    DATA.achievements.forEach((it, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'admin-item';
      wrap.innerHTML = `
        <div class="thumb"><img src="${it.src}" alt="" /></div>
        <div class="body">
          <input type="text" placeholder="عنوان الإنجاز / اسم الطالب" value="${(it.title || '').replace(/"/g, '&quot;')}" data-testid="ach-title" />
          <textarea rows="2" placeholder="وصف الإنجاز / تفاصيل" data-testid="ach-desc">${it.description || ''}</textarea>
          <select data-testid="ach-cat">
            <option value="honors" ${it.category === 'honors' ? 'selected' : ''}>تكريم</option>
            <option value="certificates" ${it.category === 'certificates' ? 'selected' : ''}>شهادة</option>
            <option value="trips" ${it.category === 'trips' ? 'selected' : ''}>رحلة</option>
            <option value="competitions" ${it.category === 'competitions' ? 'selected' : ''}>مسابقة</option>
          </select>
        </div>
        <button class="btn btn-danger btn-sm" data-testid="btn-remove-ach">حذف</button>
      `;
      const [titleI, descI, catI] = wrap.querySelectorAll('input, textarea, select');
      titleI.addEventListener('input', () => { it.title = titleI.value; saveDraft(); });
      descI.addEventListener('input', () => { it.description = descI.value; saveDraft(); });
      catI.addEventListener('change', () => { it.category = catI.value; saveDraft(); });
      wrap.querySelector('button').addEventListener('click', () => {
        if (confirm('حذف هذه الصورة؟')) {
          DATA.achievements.splice(idx, 1);
          saveDraft();
          renderAchievementsList();
        }
      });
      list.appendChild(wrap);
    });
  }

  // ====== الأنشطة ======
  function renderActivityList(type) {
    const list = document.getElementById(type === 'upcoming' ? 'adminUpcomingList' : 'adminCurrentList');
    DATA.activities = DATA.activities || { upcoming: [], current: [] };
    DATA.activities[type] = DATA.activities[type] || [];
    const arr = DATA.activities[type];
    if (arr.length === 0) {
      list.innerHTML = `<p class="muted small">لا توجد ${type === 'upcoming' ? 'أنشطة قادمة' : 'أنشطة حالية'}.</p>`;
      return;
    }
    list.innerHTML = '';
    arr.forEach((it, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'admin-item no-thumb';
      wrap.innerHTML = `
        <div class="body">
          <strong>${escapeHtml(it.title || '(بدون عنوان)')}</strong>
          ${it.datetime ? `<span class="muted small">🗓️ ${formatDate(it.datetime)}</span>` : ''}
          ${it.location ? `<span class="muted small">📍 ${escapeHtml(it.location)}</span>` : ''}
          ${it.description ? `<span class="muted small">${escapeHtml(it.description)}</span>` : ''}
        </div>
        <div class="row" style="flex:0 0 auto">
          <button class="btn btn-ghost" data-testid="btn-edit-${type}">تعديل</button>
          <button class="btn btn-danger" data-testid="btn-remove-${type}">حذف</button>
        </div>
      `;
      const [editBtn, delBtn] = wrap.querySelectorAll('button');
      editBtn.addEventListener('click', () => openActivityModal(type, it.id));
      delBtn.addEventListener('click', () => {
        if (confirm('حذف النشاط؟')) {
          DATA.activities[type].splice(idx, 1);
          saveDraft();
          renderActivityList(type);
        }
      });
      list.appendChild(wrap);
    });
  }

  document.getElementById('btnAddUpcoming').addEventListener('click', () => openActivityModal('upcoming'));
  document.getElementById('btnAddCurrent').addEventListener('click', () => openActivityModal('current'));

  function setupActivityModal() {
    const modal = document.getElementById('activityModal');
    const close = document.getElementById('activityModalClose');
    const cancel = document.getElementById('actCancel');
    const save = document.getElementById('actSave');

    [close, cancel].forEach(b => b.addEventListener('click', () => { modal.hidden = true; }));
    save.addEventListener('click', () => {
      const title = document.getElementById('actTitle').value.trim();
      const desc = document.getElementById('actDesc').value.trim();
      const loc = document.getElementById('actLocation').value.trim();
      const dt = document.getElementById('actDate').value;
      if (!title) { alert('الرجاء إدخال عنوان النشاط'); return; }
      const obj = {
        id: activityCtx.id || window.AlFawzan.uid(),
        title, description: desc, location: loc
      };
      if (activityCtx.type === 'upcoming') {
        obj.datetime = dt ? new Date(dt).toISOString() : null;
      }
      const arr = DATA.activities[activityCtx.type];
      const existingIdx = arr.findIndex(x => x.id === obj.id);
      if (existingIdx >= 0) arr[existingIdx] = obj;
      else arr.push(obj);
      saveDraft();
      renderActivityList(activityCtx.type);
      modal.hidden = true;
    });
  }

  function openActivityModal(type, id) {
    activityCtx = { type, id: id || null };
    const modal = document.getElementById('activityModal');
    const title = document.getElementById('activityModalTitle');
    title.textContent = (id ? 'تعديل' : 'إضافة') + ' ' + (type === 'upcoming' ? 'نشاط قادم' : 'نشاط حالي');
    const tEl = document.getElementById('actTitle');
    const dEl = document.getElementById('actDesc');
    const lEl = document.getElementById('actLocation');
    const dateWrap = document.getElementById('actDateWrap');
    const dtEl = document.getElementById('actDate');
    dateWrap.style.display = type === 'upcoming' ? 'block' : 'none';

    if (id) {
      const it = (DATA.activities[type] || []).find(x => x.id === id);
      if (it) {
        tEl.value = it.title || '';
        dEl.value = it.description || '';
        lEl.value = it.location || '';
        if (it.datetime) {
          // ISO -> local datetime-local
          const d = new Date(it.datetime);
          const tz = d.getTimezoneOffset() * 60000;
          dtEl.value = new Date(d - tz).toISOString().slice(0, 16);
        } else dtEl.value = '';
      }
    } else {
      tEl.value = ''; dEl.value = ''; lEl.value = ''; dtEl.value = '';
    }
    modal.hidden = false;
  }

  // ====== رفع الصور (Base64) ======
  function setupImageInputs() {
    document.getElementById('aboutImageInput').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const dataUrl = await fileToCompressedDataUrl(f);
      DATA.about.images = DATA.about.images || [];
      DATA.about.images.push({ src: dataUrl, caption: '' });
      saveDraft();
      renderAboutImages();
      e.target.value = '';
    });
    document.getElementById('achievementImageInput').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const dataUrl = await fileToCompressedDataUrl(f);
      DATA.achievements = DATA.achievements || [];
      DATA.achievements.push({
        id: window.AlFawzan.uid(),
        src: dataUrl,
        title: '',
        description: '',
        category: 'honors'
      });
      saveDraft();
      renderAchievementsList();
      e.target.value = '';
    });
  }

  function fileToCompressedDataUrl(file, maxW = 1400, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxW) { h = h * (maxW / w); w = maxW; }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ====== GitHub Settings Modal ======
  function setupGitModal() {
    const modal = document.getElementById('gitModal');
    const open = document.getElementById('btnGitSettings');
    const close = document.getElementById('gitModalClose');
    const save = document.getElementById('gitSave');
    const clear = document.getElementById('gitClear');
    const owner = document.getElementById('gitOwner');
    const repo = document.getElementById('gitRepo');
    const branch = document.getElementById('gitBranch');
    const token = document.getElementById('gitToken');

    function loadGitSettings() {
      try {
        const s = JSON.parse(localStorage.getItem(GIT_KEY) || '{}');
        owner.value = s.owner || '';
        repo.value = s.repo || '';
        branch.value = s.branch || 'main';
        token.value = s.token || '';
      } catch (_) {}
    }

    open.addEventListener('click', () => { loadGitSettings(); modal.hidden = false; });
    close.addEventListener('click', () => { modal.hidden = true; });
    save.addEventListener('click', () => {
      const settings = {
        owner: owner.value.trim(),
        repo: repo.value.trim(),
        branch: branch.value.trim() || 'main',
        token: token.value.trim()
      };
      localStorage.setItem(GIT_KEY, JSON.stringify(settings));
      modal.hidden = true;
      showStatus('success', 'تم حفظ إعدادات GitHub محلياً.');
    });
    clear.addEventListener('click', () => {
      localStorage.removeItem(GIT_KEY);
      owner.value = ''; repo.value = ''; branch.value = 'main'; token.value = '';
      showStatus('info', 'تم مسح إعدادات GitHub من جهازك.');
    });
  }

  // ====== Publish to GitHub ======
  document.getElementById('btnPublish').addEventListener('click', publish);

  async function publish() {
    const settings = JSON.parse(localStorage.getItem(GIT_KEY) || '{}');
    if (!settings.owner || !settings.repo || !settings.token) {
      showStatus('error', 'يجب أولاً ضبط إعدادات GitHub (المستخدم، المستودع، التوكن).');
      document.getElementById('btnGitSettings').click();
      return;
    }
    showStatus('info', 'جارٍ الرفع إلى GitHub...');
    try {
      const path = 'data/data.json';
      const apiBase = `https://api.github.com/repos/${settings.owner}/${settings.repo}/contents/${path}`;
      const branch = settings.branch || 'main';

      // 1) جلب SHA الحالي إن وُجد
      let sha = null;
      const getRes = await fetch(apiBase + `?ref=${encodeURIComponent(branch)}`, {
        headers: { Authorization: `Bearer ${settings.token}`, Accept: 'application/vnd.github+json' }
      });
      if (getRes.ok) {
        const cur = await getRes.json();
        sha = cur.sha;
      } else if (getRes.status !== 404) {
        const err = await getRes.json().catch(() => ({}));
        throw new Error('فشل قراءة الملف الحالي: ' + (err.message || getRes.status));
      }

      // 2) رفع المحتوى الجديد
      const json = JSON.stringify(DATA, null, 2);
      const contentB64 = b64EncodeUnicode(json);
      const body = {
        message: 'تحديث محتوى الموقع من لوحة المشرف',
        content: contentB64,
        branch
      };
      if (sha) body.sha = sha;

      const putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${settings.token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!putRes.ok) {
        const err = await putRes.json().catch(() => ({}));
        throw new Error('فشل النشر: ' + (err.message || putRes.status));
      }

      // مسح الـ draft المحلي بعد النشر الناجح
      localStorage.removeItem(DRAFT_KEY);
      showStatus('success', 'تم النشر بنجاح. قد تحتاج دقيقة أو دقيقتين لظهور التغييرات على GitHub Pages.');
    } catch (e) {
      showStatus('error', e.message || 'حدث خطأ أثناء النشر.');
    }
  }

  function b64EncodeUnicode(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('ar-EG', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (_) { return iso; }
  }

  // ====== بدء ======
  if (isLogged()) {
    enterDashboard();
  }
})();
