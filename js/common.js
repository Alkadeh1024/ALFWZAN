/* =====================================================
   common.js — مشترك بين جميع الصفحات
   - تحميل البيانات من data.json (مع قراءة أحدث نسخة من localStorage إن وُجدت)
   - مساعدات الترجمة لتطبيق التعديلات على عناصر [data-edit]
   - مساعد قائمة الموبايل
   ===================================================== */
(function () {
  const DATA_PATH = 'data/data.json';
  // إن وُجدت نسخة محرّرة محلياً (للمعاينة قبل النشر) نستخدمها
  const LOCAL_DRAFT_KEY = 'alfawzan_local_draft';

  function deepGet(obj, path) {
    return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
  }
  function deepSet(obj, path, value) {
    const keys = path.split('.');
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      if (cur[keys[i]] === undefined || cur[keys[i]] === null) cur[keys[i]] = {};
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
  }

  async function loadData() {
    // أول حاجة: لو فيه draft محلي (المشرف لسه ما نشرش) اعرضه له
    const draft = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (draft) {
      try { return JSON.parse(draft); } catch (e) { /* ignore */ }
    }
    try {
      const res = await fetch(DATA_PATH + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('failed');
      return await res.json();
    } catch (e) {
      console.warn('فشل تحميل data.json، استخدام بيانات افتراضية فارغة', e);
      return defaultData();
    }
  }

  function defaultData() {
    return {
      hero: { title: 'مركز الفوزان', lead: '' },
      stats: { students: '', teachers: '', years: '' },
      about: { title: 'لمحة عنّا', paragraph1: '', paragraph2: '', feature1: '', feature2: '', feature3: '', feature4: '', images: [] },
      register: { title: '', text: '', url: '#', note: '' },
      achievements: [],
      activities: { upcoming: [], current: [] },
      footer: { about: '', contact: '', copyright: '© الفوزان' }
    };
  }

  function applyEdits(data, root = document) {
    root.querySelectorAll('[data-edit]').forEach(el => {
      const path = el.getAttribute('data-edit');
      const val = deepGet(data, path);
      if (val !== undefined && val !== null && val !== '') el.textContent = val;
    });
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  // قائمة الموبايل
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.menu-toggle');
    if (t) {
      const nav = document.querySelector('.primary-nav');
      if (nav) nav.classList.toggle('open');
    }
  });

  // public API
  window.AlFawzan = {
    DATA_PATH,
    LOCAL_DRAFT_KEY,
    loadData,
    applyEdits,
    deepGet,
    deepSet,
    uid,
    defaultData,
  };
})();
