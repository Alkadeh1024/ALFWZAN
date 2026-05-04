/* index.js — الصفحة الرئيسية */
(async function () {
  const data = await window.AlFawzan.loadData();
  window.AlFawzan.applyEdits(data);

  // رابط التسجيل
  const regLink = document.getElementById('registerLink');
  if (regLink && data.register && data.register.url) {
    regLink.setAttribute('href', data.register.url);
  }

  // معرض صور لمحة عنا
  const aboutGallery = document.getElementById('aboutGallery');
  const images = (data.about && data.about.images) || [];
  if (aboutGallery) {
    if (images.length === 0) {
      aboutGallery.classList.add('empty');
      aboutGallery.innerHTML = '<p>لم تُضَف صور بعد لقسم "لمحة عنا".</p>';
    } else {
      aboutGallery.innerHTML = '';
      images.forEach(img => {
        const fig = document.createElement('figure');
        fig.className = 'about-img';
        fig.innerHTML = `
          <img src="${img.src}" alt="${(img.caption || '').replace(/"/g, '&quot;')}" loading="lazy" />
          ${img.caption ? `<figcaption>${escapeHtml(img.caption)}</figcaption>` : ''}
        `;
        aboutGallery.appendChild(fig);
      });
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
})();
