/* شريط اختيار الألوان للعميل. الرابط يحفظ الاختيار: ?c=linen */
(() => {
  const P = [['lace', 'الدانتيل', ['#0E0E0E', '#F3F3F3', '#FFFFFF']], ['linen', 'الكتان', ['#75665A', '#EADFD1', '#F3EEE7']], ['silver', 'الفضي', ['#16181A', '#D8DCE0', '#EFF1F3']], ['wine', 'العنابي', ['#5C1220', '#F3E1E0', '#F7F1F1']], ['champ', 'الشمبانيا', ['#DCCBA6', '#EBDFC6', '#F6F2E9']], ['rose', 'الوردي', ['#E6C6C5', '#F2DCDB', '#FAF3F2']], ['olive', 'الزيتي', ['#414A2C', '#E3E7D3', '#F3F4EE']], ['navy', 'الكحلي', ['#182440', '#DEE4F0', '#F1F3F7']], ['plum', 'البنفسجي', ['#3B2145', '#EADFEE', '#F6F2F7']], ['now', 'الحالي', ['#151515', '#5B4036', '#F4F4F4']]];
  const el = document.createElement('section'); el.className = 'pal'; el.setAttribute('aria-label', 'ألوان المتجر');
  el.innerHTML = `<header><b>جرّبي ألوان المتجر</b><button type="button" aria-expanded="true">إخفاء</button></header><ul>${P.map(p => `<li><button type="button" data-k="${p[0]}"><span aria-hidden="true">${p[2].map(c => `<i style="background:${c}"></i>`).join('')}</span>${p[1]}</button></li>`).join('')}</ul>`;
  document.body.append(el);
  const set = k => {
    document.documentElement.dataset.c = k;
    el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    const u = new URL(location.href); u.searchParams.set('c', k); history.replaceState(history.state, '', u);
  };
  const q = new URLSearchParams(location.search).get('c'); set(P.some(p => p[0] === q) ? q : 'lace');
  el.querySelector('ul').onclick = e => { const b = e.target.closest('[data-k]'); if (b) set(b.dataset.k) };
  const t = el.querySelector('header button');
  t.onclick = () => { const m = el.classList.toggle('min'); t.textContent = m ? 'الألوان' : 'إخفاء'; t.setAttribute('aria-expanded', !m) };
})();
