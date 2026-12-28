(() => {
  const P = window.MAGLA, by = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('magla-' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('magla-' + k, JSON.stringify(v)) } catch { } } };
  document.documentElement.classList.add('js');

  /* ---------- بيانات المتجر ---------- */
  const CATS = [
    ['eve', 'فساتين سهرة', '1829927516-0'], ['new', 'وصل حديثاً', '1831896519-0'], ['best', 'الأكثر مبيعاً', '475275068-0'],
    ['eng', 'خطوبة', '741653752-0'], ['midi', 'فساتين ميدي', '463883287-0'], ['jal', 'جلابيات', '434708126-0'],
    ['mat', 'فساتين حوامل', '1997586975-0'], ['sale', 'عروض', '620960799-0']];
  const CN = Object.fromEntries(CATS.map(c => [c[0], c[1]])); CN.fav = 'المفضلة'; CN.all = 'كل الفساتين';
  // دليل مقاسات ماقلا بالإنش: الصدر، الخصر، الأرداف
  const SZ = { XS: [30, 24, 32], S: [32, 26, 34], M: [34, 28, 36], L: [36, 30, 38], XL: [38, 32, 40], XXL: [40, 34, 42], XXXL: [42, 36, 44], XXXXL: [44, 38, 46] };
  const cm = i => Math.round(i * 2.54), FREE = 699, WA = 'https://wa.me/966575869428', SITE = 'https://magla-dresses.com';
  const CITY = { jed: ['جدة', 40], mak: ['مكة', 50], ksa: ['باقي مدن المملكة', null] };
  const COL = [...new Set(P.map(p => p.col))];

  let bag = store.get('bag', []).filter(l => by[l.id]), fav = store.get('fav', []), my = store.get('size', null), ev = store.get('event', ''), city = store.get('city', 'jed');
  let flt = { size: null, col: null, price: null, sort: 'def' }, chosen = null;

  const n = x => x.toLocaleString('en-US'), R = x => `${n(x)} ريال`, ic = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;
  const im = (id, k = 0, s = '') => `img/${id}-${k}${s}.webp`;
  const price = p => `<p class="pr"><span>${R(p.p)}</span>${p.r > p.p ? `<del>${n(p.r)}</del>` : ''}</p>`;
  const avail = p => p.z.filter(z => z[1]);
  const full = p => (p.n.startsWith('جلابية') ? '' : 'فستان ') + p.n;

  /* ---------- مواعيد الوصول: تجهيز 2 إلى 4 أيام عمل عدا الجمعة، ثم توصيل 3 إلى 6 أيام ---------- */
  const plus = (d, k) => { d = new Date(d); d.setDate(d.getDate() + k); return d };
  const work = (d, k) => { d = new Date(d); while (k) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) k-- } return d };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d };
  const early = () => plus(work(today(), 2), 3), late = () => plus(work(today(), 4), 6);
  const fd = d => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(d).replace('،', '');
  const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const evd = () => { if (!ev) return null; const [y, m, d] = ev.split('-').map(Number); return new Date(y, m - 1, d) };
  function verdict(sale) {
    const e = evd(); if (!e || isNaN(e)) return '';
    const days = Math.round((e - today()) / 864e5);
    if (days < 0) return 'هذا التاريخ مضى. اختاري تاريخ مناسبتك القادمة.';
    if (e <= early()) return `الوقت لا يكفي للتوصيل المعتاد، أقرب وصول ${fd(early())}. كلّمينا على الواتساب قبل الطلب.`;
    if (e <= late()) return `الوقت ضيق: الوصول بين ${fd(early())} و${fd(late())}. تأكدي معنا قبل الطلب.`;
    if (days < 14) return `يصلك قبل مناسبتك، في موعد أقصاه ${fd(late())}. ${sale ? 'تأكدي من المقاس قبل الطلب.' : 'وقت الاستبدال محدود، فتأكدي من المقاس.'}`;
    return `عندك وقت كافٍ. لو طلبتِ اليوم يصلك في موعد أقصاه ${fd(late())}${sale ? '' : '، ويبقى وقت لتبديل المقاس'}.`;
  }

  /* ---------- قطع مشتركة ---------- */
  const heart = p => `<button class="ib fav" data-fav="${p.id}" aria-pressed="${fav.includes(p.id)}" aria-label="حفظ ${p.n} في المفضلة">${ic('heart')}</button>`;
  const card = (p, i = 0, k = 0) => {
    const a = avail(p), off = p.r > p.p ? Math.round((1 - p.p / p.r) * 100) : 0, src = k ? im(p.id, k) : im(p.id, 0, 's');
    return `<li class="card rv" style="--d:${i % 4 * 70}ms"><div class="ph"><img src="${src}" alt="${full(p)}، ${p.s}" loading="lazy" width="520" height="650">${p.k > 1 && !k ? `<img class="alt" src="${im(p.id, 1, 's')}" alt="" loading="lazy" width="520" height="650">` : ''}${off ? `<span class="bg off">خصم ${off}%</span>` : p.c.includes('new') && route()[1] !== 'new' ? '<span class="bg">جديد</span>' : ''}</div>${heart(p)}
      <button class="add" data-pick="${p.id}" aria-label="اختاري مقاس ${p.n}">${ic('bag')}<span>اختاري المقاس</span></button>
      <div class="nm"><h3><a href="#/p/${p.id}">${p.n}</a></h3><p class="ds">${p.s}</p>${price(p)}</div><i class="dot" style="background:${tint(p)}" title="${p.col}"></i>${a.length <= 2 ? `<p class="low">بقي مقاس ${a.map(z => z[0]).join(' و')} فقط</p>` : ''}</li>`
  };
  const sizes = (p, sel) => `<div class="szs" role="group" aria-label="المقاسات">${p.z.map(([z, ok, x]) => `<button class="sz" data-size="${z}" aria-pressed="${sel === z}" ${ok ? '' : 'disabled aria-label="' + z + ' نفد"'}><span>${z}</span>${ok && x ? `<small>+${x} ريال</small>` : ''}</button>`).join('')}</div>`;
  const szNote = (p, z) => {
    if (!z) return 'اختاري مقاسك، ونعرض لك قياساته بالسنتيمتر.';
    if (z === 'تفصيل') return 'تفصيل على قياساتك. لا يُستبدل ولا يُسترجع، ونتواصل معك لأخذ القياسات.';
    const s = SZ[z]; return (z === my ? 'هذا مقاسك المحفوظ. ' : '') + (s ? `الصدر ${cm(s[0])} سم، الخصر ${cm(s[1])} سم، الأرداف ${cm(s[2])} سم.` : '');
  };
  const dress = p => p.p + (p.z.find(z => z[0] === chosen)?.[2] || 0);

  /* ---------- الرئيسية ---------- */
  const FEAT = [['852223900', 1], ['741653752', 1], ['1094073018', 0], ['2109545017', 2], ['1831896519', 0], ['1394169460', 2], ['2003031962', 1], ['1480092490', 1]];
  const COVER = { all: '221796130-0', eve: '2109545017-1', new: '1094073018-1', best: '2003031962-0', eng: '741653752-0', midi: '463883287-4', jal: '434708126-3', mat: '1997586975-4', sale: '620960799-3' };
  const arrows = `<button class="ar pv" data-reel="-1" aria-label="السابق">${ic('back')}</button><button class="ar nx" data-reel="1" aria-label="التالي">${ic('back')}</button>`;
  const banner = (src, pos, t, s, href, b) => `<a class="ban rv" href="${href}"><img src="${src}" alt="" loading="lazy" width="1000" height="1250" style="object-position:${pos}"><div><h2>${t}</h2><p>${s}</p><span class="btn w">${b}</span></div></a>`;
  function home() {
    const best = P.filter(p => p.c.includes('best') && !['852223900', '2003031962', '1831896519'].includes(p.id)).slice(0, 8), D = by['620960799'], F = by['852223900'];
    return `
    <section class="wrap"><div class="hero"><picture><source media="(min-width:768px)" srcset="img/v4/hero.webp" width="1958" height="780"><img src="img/687013286-1.webp" width="1000" height="1250" alt="عارضة تضحك بفستان دوما الأحمر، وبجانبها علبة ماقلا" fetchpriority="high"></picture>
      <div class="hero-t"><h1>فستان يليق بفرحتك</h1><p>فساتين سهرة وخطوبة، وموعد وصولها واضح قبل الطلب.</p><a class="btn w" href="#/c/all">تسوّقي الفساتين</a></div></div></section>

    <section class="sec wrap"><div class="hd rv"><div><h2>فساتين مختارة</h2><p>اختاري ما يشبهك من ماقلا.</p></div><a class="see" href="#/c/all">كل الفساتين${ic('go')}</a></div>
      <div class="rl"><ul class="reel" tabindex="0" aria-label="فساتين مختارة، مرّري للجانبين">${FEAT.map(([id, k], i) => card(by[id], i, k)).join('')}</ul>${arrows}</div></section>

    <section class="sec wrap aim"><div class="rv"><h2>ماقلا علامة سعودية لفساتين السهرات والمناسبات، تختارينها وأنتِ مطمئنة.</h2><p>تعرفين قياسات فستانك بالسنتيمتر، وتكلفة شحنه، وموعد وصوله قبل أن تدفعي.</p>
      <ul>${[['tape', 'المقاس بالسنتيمتر'], ['truck', 'الموعد قبل الطلب'], ['fit', 'تجربة عند الباب في جدة ومكة']].map(x => `<li>${ic(x[0])}${x[1]}</li>`).join('')}</ul><button class="btn" data-open="finder">اعرفي مقاسك</button></div></section>

    <section class="sec wrap duo">${banner('img/2003031962-1.webp', '50% 12%', 'الأكثر مبيعاً', 'فساتين طلبتها عميلاتنا أكثر من غيرها', '#/c/best', 'تسوّقي الآن')}${banner('img/221796130-4.webp', '50% 8%', 'وصل حديثاً', 'تصاميم انضمت للمتجر مؤخراً', '#/c/new', 'تسوّقي الآن')}</section>

    <section class="sec wrap"><div class="hd rv"><div><h2>تسوّقي حسب القسم</h2><p>لكل مناسبة قسمها.</p></div></div>
      <div class="rl cats"><ul class="reel" tabindex="0" aria-label="الأقسام، مرّري للجانبين">${CATS.map((c, i) => `<li class="ct1 rv" style="--d:${i % 5 * 60}ms"><a href="#/c/${c[0]}"><div class="ph"><img src="img/${COVER[c[0]]}.webp" alt="" loading="lazy" width="520" height="650"></div><h3>${c[1]}</h3><p>${count(P.filter(p => p.c.includes(c[0])).length)}</p></a></li>`).join('')}</ul>${arrows}</div></section>

    <section class="sec wrap"><div class="deal"><img src="${im(D.id, 3)}" alt="كورسيه فستان رونا الأحمر ورقبة الهالتر" loading="lazy" width="666" height="1000"><div class="rv"><h2>رونا، أقل بـ${R(D.r - D.p)}</h2><p>كورسيه ميكادو، ورقبة هالتر من التل، وتنورة بورود جوري وذيل طويل.</p><p class="big"><b>${R(D.p)}</b> <del>${n(D.r)}</del></p><a class="btn" href="#/p/${D.id}">شوفي فستان رونا</a><small>المنتجات المخفّضة لا تُستبدل ولا تُسترجع.</small></div></div></section>

    <section class="sec wrap"><div class="hd rv"><div><h2>المزيد من الأكثر مبيعاً</h2><p>اضغطي على السلة لاختيار المقاس مباشرة.</p></div><a class="see" href="#/c/best">عرض الكل${ic('go')}</a></div><ul class="grid">${best.map((p, i) => card(p, i)).join('')}</ul></section>

    <section class="sec wrap"><div class="film"><video src="img/film.mp4" poster="${im(F.id)}" muted loop playsinline preload="metadata" aria-label="فستان نظرة أثناء الحركة"></video><div class="rv"><h2>شوفي الهدب وهو يتحرك</h2><p>نظرة: صدر مطرّز بنقوش ملوّنة، وهدب زيتي طويل يمشي معك خطوة بخطوة.</p><a class="btn" href="#/p/${F.id}">شوفي فستان نظرة</a></div></div></section>

    <section class="sec wrap"><div class="hd rv"><div><h2>قالوا عن ماقلا</h2><p>من 933 رأياً في المتجر.</p></div><a class="see" href="${SITE}/testimonials" target="_blank" rel="noopener">كل الآراء${ic('go')}</a></div>
      <ul class="say">${SAY.map((s, i) => `<li class="rv" style="--d:${i * 70}ms"><blockquote>${s[0]}</blockquote><p>${s[1]}، مشترية موثّقة</p></li>`).join('')}</ul></section>

    <section class="sec wrap"><div class="when"><h2>متى مناسبتك؟</h2><p>اكتبي التاريخ، ونقول لك إن كان الفستان يصل قبلها.</p>
      <form id="when"><select name="dd" aria-label="اليوم" required><option value="">اليوم</option>${Array.from({ length: 31 }, (_, i) => `<option ${evd()?.getDate() === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select name="mm" aria-label="الشهر" required><option value="">الشهر</option>${MON.map((m, i) => `<option value="${i}" ${evd()?.getMonth() === i ? 'selected' : ''}>${m}</option>`).join('')}</select><button class="btn">تأكدي</button></form><output aria-live="polite">${verdict()}</output></div></section>`;
  }
  // آراء منشورة في صفحة آراء العملاء بالمتجر
  const SAY = [['الفستان جدا جميل ووصلني نفس ماهو بالصوره بالضبط', 'امجاد'], ['الفستان رهيب زي الصوره والمقاس مضبوط', 'رحاب'], ['ماتوقعت ابدًا صراحة فخم ويسوا دبلات السعر', 'بشرى']];

  /* ---------- كل الفساتين ---------- */
  const PR = { a: ['أقل من 450 ريال', 0, 449], b: ['450 إلى 650 ريال', 450, 650], c: ['أكثر من 650 ريال', 651, 1e6] };
  function listFor(c) {
    let l = c === 'fav' ? P.filter(p => fav.includes(p.id)) : c === 'all' ? [...P] : P.filter(p => p.c.includes(c));
    if (flt.size) l = l.filter(p => p.z.some(z => z[0] === flt.size && z[1]));
    if (flt.col) l = l.filter(p => p.col === flt.col);
    if (flt.price) l = l.filter(p => p.p >= PR[flt.price][1] && p.p <= PR[flt.price][2]);
    if (flt.sort === 'lo') l.sort((a, b) => a.p - b.p); if (flt.sort === 'hi') l.sort((a, b) => b.p - a.p);
    if (flt.sort === 'def') l.sort((a, b) => (avail(b).length > 2) - (avail(a).length > 2)); // المتوفر أولاً
    return l;
  }
  const count = k => k === 1 ? 'فستان واحد' : k === 2 ? 'فستانان' : k <= 10 ? k + ' فساتين' : k + ' فستاناً';
  const sel = (k, t, opts, v) => `<select class="fs" data-flt="${k}" aria-label="${t}" ${v ? 'data-on' : ''}><option value="">${t}</option>${opts.map(o => `<option value="${o[0]}" ${o[0] === v ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`;
  function cat(c) {
    const l = listFor(c), on = flt.size || flt.col || flt.price;
    return `<div class="wrap"><div class="ph1"><h1>${CN[c]}</h1><p>${c === 'sale' ? 'المنتجات المخفّضة لا تُستبدل ولا تُسترجع.' : c === 'fav' ? 'الفساتين التي حفظتِها.' : 'للسهرات والخطوبة والأعياد، ومقاساتها بالسنتيمتر.'}</p></div>
      <div class="tools"><select class="fs" data-flt="cat" aria-label="القسم">${[['all', 'كل الفساتين'], ...CATS, ['fav', 'المفضلة']].map(x => `<option value="${x[0]}" ${x[0] === c ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>${sel('size', 'المقاس', Object.keys(SZ).map(z => [z, z]), flt.size)}${sel('col', 'اللون', COL.map(z => [z, z]), flt.col)}${sel('price', 'السعر', Object.entries(PR).map(([k, v]) => [k, v[0]]), flt.price)}
        <label class="so"><span>الترتيب</span><select class="fs" data-flt="sort">${[['def', 'المتوفر أولاً'], ['lo', 'الأقل سعراً'], ['hi', 'الأعلى سعراً']].map(z => `<option value="${z[0]}" ${flt.sort === z[0] ? 'selected' : ''}>${z[1]}</option>`).join('')}</select></label></div>
      <p class="cn" aria-live="polite">${count(l.length)}${on ? ' <button class="tl" data-clear>إلغاء التصفية</button>' : ''}</p>
      ${l.length ? `<ul class="grid">${l.map((p, i) => card(p, i)).join('')}</ul>` : `<div class="none"><h2>${c === 'fav' && !on ? 'ما حفظتِ فساتين بعد' : 'لا يوجد فستان بهذه المواصفات'}</h2><p>${c === 'fav' && !on ? 'اضغطي على القلب فوق أي فستان ليظهر هنا.' : 'جرّبي لوناً أو مقاساً آخر.'}</p>${on ? '' : '<a class="btn" href="#/c/all">كل الفساتين</a>'}</div>`}</div>`;
  }

  /* ---------- صفحة الفستان ---------- */
  const HEX = { 'أحمر': '#B5121F', 'أسود': '#1A1A1A', 'أبيض': '#F4F0E8', 'بيج': '#D9C6A8', 'أخضر': '#5F6B45', 'وردي': '#E3A7B2', 'كحلي': '#1E2A44', 'أزرق': '#5C7FA8', 'بني': '#5B3A2B', 'ذهبي': '#C5A05A', 'أصفر': '#EFD98A', 'رمادي': '#9A9A9A', 'فضي': '#C0C2C6', 'عنابي': '#5E1224', 'موف': '#9A7FA6', 'بنفسجي': '#6B4C86', 'برتقالي': '#D9793A' };
  // لون أدق من وصف الفستان، لأن الكحلي والتيفاني كلاهما مصنّف أزرق
  const FINE = [['كحلي', '#1E2A44'], ['تيفاني', '#9CC3C0'], ['عنابي', '#5E1224'], ['لحمي', '#D9B69C'], ['كريمي', '#EFE3CB'], ['أوف وايت', '#F4F0E8'], ['زيتي', '#5F6B45']];
  const tint = p => (FINE.find(f => p.s.includes(f[0])) || [0, HEX[p.col] || '#ddd'])[1];
  function pdp(p) {
    chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null;
    const sale = p.r > p.p, near = P.filter(x => x.id !== p.id && x.c[0] === p.c[0] && (x.col === p.col || x.c.some(c => c !== 'eve' && c !== 'new' && p.c.includes(c)))).slice(0, 4), K = Array.from({ length: p.k }, (_, k) => k);
    return `<article class="pdp">
      <div class="gal"><a class="ib bk" href="#/c/${p.c[0]}" aria-label="رجوع إلى ${CN[p.c[0]]}">${ic('back')}</a>${heart(p)}
        <ul tabindex="0" aria-label="صور ${full(p)}">${K.map(k => `<li><img src="${im(p.id, k)}" alt="${full(p)}، صورة ${k + 1} من ${p.k}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} width="1000" height="1250"></li>`).join('')}</ul><span class="num" aria-hidden="true">1 من ${p.k}</span>
        <div class="th">${K.map(k => `<button data-th="${k}" aria-label="الصورة ${k + 1}" aria-pressed="${!k}"><img src="${im(p.id, k)}" alt="" loading="lazy" width="80" height="100"></button>`).join('')}</div></div>
      <div class="inf">
        <h1>${full(p)}</h1><p class="ds">${p.s}</p><div class="t1">${price(p)}<p class="pay">أو 4 دفعات، كل دفعة ${n(p.p / 4)} ريال</p></div>
        <p class="clr"><i style="background:${tint(p)}"></i>اللون: ${p.col}</p>
        <div id="szbox"><div class="szh"><h2>المقاس</h2><button data-open="finder">اعرفي مقاسك بالسنتيمتر</button></div>${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>
        ${sale ? '<p class="warn">هذا الفستان مخفّض، فلا يُستبدل ولا يُسترجع. تأكدي من المقاس قبل الطلب.</p>' : ''}
        <div class="buy"><p><b id="pp">${R(dress(p))}</b><small>${p.p >= FREE ? 'الشحن مجاني' : 'الشحن: جدة 40، مكة 50'}</small></p><button class="btn" data-add="${p.id}">أضيفي للسلة</button></div>
        <p class="arr">${ic('truck')}<span>لو طلبتِ اليوم يصلك بين <strong>${fd(early())}</strong> و<strong>${fd(late())}</strong>.${ev ? `<br>${verdict(sale)}` : ''}</span></p>
        <div class="acc">
          <details open><summary>عن الفستان</summary><p>${p.d}</p></details>
          <details><summary>القياسات والعناية</summary><dl>${p.len ? `<div><dt>الطول</dt><dd>${p.len} سم</dd></div>` : ''}<div><dt>العارضة تلبس</dt><dd>مقاس S</dd></div><div><dt>العناية</dt><dd>بخار بحرارة منخفضة، ويُجفف بالتعليق</dd></div></dl></details>
          <details><summary>الشحن والاستبدال</summary><dl><div><dt>جدة</dt><dd>${p.p >= FREE ? 'مجاني' : R(40)}</dd></div><div><dt>مكة</dt><dd>${p.p >= FREE ? 'مجاني' : R(50)}</dd></div>${sale ? '<div><dt>الاستبدال</dt><dd>غير متاح للمخفّض</dd></div>' : '<div><dt>استبدال المقاس</dt><dd>خلال يومين من الاستلام</dd></div><div><dt>رسوم الاستبدال</dt><dd>35 مع المندوب، 60 لباقي المدن</dd></div>'}</dl></details>
        </div>
        <p class="ask"><a class="tl" href="${WA}" target="_blank" rel="noopener">محتارة في المقاس؟ كلّمينا على الواتساب</a></p>
      </div></article>
      ${near.length ? `<section class="sec wrap"><h2 class="ct">قد يعجبك أيضاً</h2><ul class="grid">${near.map((p, i) => card(p, i)).join('')}</ul></section>` : ''}`;
  }

  /* ---------- النوافذ ---------- */
  const head = t => `<div class="dh"><h2>${t}</h2><button class="ib" data-close aria-label="إغلاق">${ic('x')}</button></div>`;
  const V = {
    menu: () => head('الأقسام') + `<div class="db"><nav class="mn"><a href="#/c/all"><img src="img/221796130-0s.webp" alt="" width="56" height="68"><span>كل الفساتين<small>${count(P.length)}</small></span></a>${CATS.map(c => `<a href="#/c/${c[0]}"><img src="img/${c[2]}s.webp" alt="" width="56" height="68"><span>${c[1]}<small>${count(P.filter(p => p.c.includes(c[0])).length)}</small></span></a>`).join('')}</nav><nav class="mx" aria-label="روابط"><a href="#/c/fav">المفضلة</a><a href="${SITE}/redirect/pages/1625268268" target="_blank" rel="noopener">الشحن والتوصيل</a><a href="${SITE}/redirect/pages/2076944751" target="_blank" rel="noopener">الاستبدال والاسترجاع</a><a href="${WA}" target="_blank" rel="noopener">تواصلي معنا على الواتساب</a></nav></div>`,
    search: () => head('بحث') + `<div class="db wrap" style="width:100%"><div class="sf">${ic('search')}<input type="search" id="q" placeholder="اسم الفستان أو لونه أو قماشه" aria-label="بحث" autocomplete="off"></div><div class="chips" style="margin:12px 0">${COL.map(c => `<button class="chip" data-q="${c}">${c}</button>`).join('')}</div><div id="hits" aria-live="polite"></div></div>`,
    pick: p => head('اختاري المقاس') + `<div class="db"><div class="pk"><img src="${im(p.id, 0, 's')}" alt=""><div><h3>${full(p)}</h3><p class="ds">${p.s}</p>${price(p)}</div></div><div id="szbox">${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>${p.r > p.p ? '<p class="warn">مخفّض، فلا يُستبدل ولا يُسترجع.</p>' : ''}</div><div class="df"><button class="btn wide" data-add="${p.id}">أضيفي للسلة</button></div>`,
    finder: () => head('اعرفي مقاسك') + `<div class="db"><p>قيسي بشريط القياس فوق ملابس خفيفة، والشريط غير مشدود.</p><div class="un" role="group" aria-label="وحدة القياس"><button data-u="cm" aria-pressed="${unit === 'cm'}">سنتيمتر</button><button data-u="in" aria-pressed="${unit === 'in'}">إنش</button></div>
      <form id="fit"><div class="ms">${[['b', 'الصدر', 'أعرض نقطة'], ['w', 'الخصر', 'فوق السرّة بقليل'], ['h', 'الأرداف', 'أعرض نقطة']].map(m => `<label>${m[1]}<small>${m[2]}</small><input name="${m[0]}" inputmode="decimal" autocomplete="off" required></label>`).join('')}</div><button class="btn wide" style="margin-top:14px">احسبي مقاسي</button></form><div id="res" aria-live="polite"></div>
      <details><summary>جدول المقاسات كاملاً</summary>${table()}</details></div>`,
    cart: () => {
      const hd = `<div class="dh"><h2>${ic('bag')}سلتك${pcs() ? `<i>${pcs()}</i>` : ''}</h2><button class="ib" data-close aria-label="إغلاق">${ic('x')}</button></div>`;
      if (!bag.length) return hd + `<div class="db none"><h2>سلتك فارغة</h2><p>ابدئي من الأكثر مبيعاً.</p><a class="btn" href="#/c/best">الأكثر مبيعاً</a></div>`;
      const sub = bag.reduce((s, l) => s + unitP(l) * (l.q || 1), 0), left = FREE - sub, sh = left <= 0 ? 0 : CITY[city][1];
      return hd + `<div class="db"><div class="free" style="--w:${Math.min(100, sub / FREE * 100)}%">${left > 0 ? `باقي لك ${R(left)} على الشحن المجاني` : 'الشحن مجاني لطلبك'}<i></i></div>
        ${bag.map((l, i) => { const p = by[l.id], q = l.q || 1; return `<div class="ln"><a href="#/p/${p.id}"><img src="${im(p.id, 0, 's')}" alt="${full(p)}"></a><div><div class="r"><h3>${full(p)}</h3><button class="ib rm" data-rm="${i}" aria-label="حذف ${p.n}">${ic('bin')}</button></div>
          <select data-ls="${i}" aria-label="مقاس ${p.n}">${avail(p).map(z => `<option value="${z[0]}" ${z[0] === l.z ? 'selected' : ''}>${z[0] === 'تفصيل' ? '' : 'مقاس '}${z[0]}${z[2] ? ` (+${z[2]})` : ''}</option>`).join('')}</select>${p.r > p.p ? '<p class="no">مخفّض: لا يُستبدل ولا يُسترجع</p>' : ''}
          <div class="r"><div class="qt" role="group" aria-label="العدد"><button data-q1="${i}:-1" aria-label="أقل" ${q < 2 ? 'disabled' : ''}>−</button><b>${q}</b><button data-q1="${i}:1" aria-label="أكثر">+</button></div><b>${R(unitP(l) * q)}</b></div></div></div>` }).join('')}</div>
        <div class="df"><div class="sum"><div><span>الفساتين</span><span>${R(sub)}</span></div><div><label for="cty">الشحن إلى</label><select id="cty">${Object.entries(CITY).map(([k, c]) => `<option value="${k}" ${k === city ? 'selected' : ''}>${c[0]}</option>`).join('')}</select><span>${sh === 0 ? 'مجاني' : sh == null ? 'يحدده المتجر' : R(sh)}</span></div><div class="tt"><span>الإجمالي</span><span>${sh == null ? R(sub) + ' + الشحن' : R(sub + sh)}</span></div></div><p class="nt">يصلك بين ${fd(early())} و${fd(late())}، وبدون تسجيل حساب.</p><button class="btn wide" data-pay>إتمام الطلب</button></div>`;
    }
  };
  const pcs = () => bag.reduce((s, l) => s + (l.q || 1), 0);
  const unitP = l => by[l.id].p + (by[l.id].z.find(z => z[0] === l.z)?.[2] || 0);
  let unit = 'cm';
  const table = () => `<table class="tb"><thead><tr><th>المقاس</th><th>الصدر</th><th>الخصر</th><th>الأرداف</th></tr></thead><tbody>${Object.entries(SZ).map(([k, v]) => `<tr class="${k === my ? 'me' : ''}"><th>${k}</th>${v.map(x => `<td>${unit === 'cm' ? cm(x) : x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  function open(id, arg) { const d = $('#' + id); d.innerHTML = V[id](arg); d.classList.remove('bye'); if (!d.open) d.showModal(); if (id === 'search') { hits(''); $('#q').focus() } }
  function close(d) { if (!d?.open || d.classList.contains('bye')) return; d.classList.add('bye'); setTimeout(() => { d.close(); d.classList.remove('bye') }, 180) }
  function toast(t) { $$('.toast').forEach(x => x.remove()); const e = document.createElement('p'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; ($$('dialog[open]').pop() || document.body).append(e); setTimeout(() => e.remove(), 3600) }
  function hits(q) {
    q = q.trim().replace(/[أإآ]/g, 'ا'); const N = s => s.replace(/[أإآ]/g, 'ا');
    const l = P.filter(p => !q ? p.c.includes('best') : N([p.n, p.s, p.col, p.d].join(' ')).includes(q)).slice(0, q ? 20 : 4);
    $('#hits').innerHTML = `<p style="font-weight:500">${!q ? 'الأكثر مبيعاً' : l.length ? count(l.length) : 'لا توجد نتائج. جرّبي لوناً مثل أسود أو أخضر.'}</p>` + l.map(p => `<a class="row" href="#/p/${p.id}"><img src="${im(p.id, 0, 's')}" alt=""><div><h3>${p.n}</h3><p style="font-size:var(--s);color:var(--mute)">${p.s}</p>${price(p)}</div></a>`).join('');
  }
  function badge() { const c = $('#cnt'); c.textContent = pcs(); c.hidden = !bag.length; $('[data-open=cart]').setAttribute('aria-label', `السلة، ${bag.length ? count(pcs()) : 'فارغة'}`) }

  /* ---------- التنقل ---------- */
  const route = () => { const m = location.hash.match(/^#\/([cp])\/(\w+)/); return m && (m[1] === 'p' ? by[m[2]] : CN[m[2]]) ? [m[1], m[2]] : ['h'] };
  function wire() {
    const o = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(e => o ? o.observe(e) : e.classList.add('on'));
    const v = $('.film video'); if (v && !matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => { }) : v.pause()).observe(v);
    $$('.rl').forEach(b => { const l = $('.reel', b), [a, z] = $$('.ar', b), f = () => { const x = Math.abs(l.scrollLeft); a.disabled = x < 8; z.disabled = x > l.scrollWidth - l.clientWidth - 8 }; l.addEventListener('scroll', f, { passive: true }); f() });
    const g = $('.gal ul'); if (g) g.addEventListener('scroll', () => { const i = Math.round(Math.abs(g.scrollLeft) / g.clientWidth); $('.gal .num').textContent = `${i + 1} من ${g.children.length}`; $$('.th button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)) }, { passive: true });
  }
  function draw(keep) {
    const [k, a] = route(); $$('dialog[open]').forEach(d => d.close());
    $('#main').innerHTML = k === 'h' ? home() : k === 'c' ? cat(a) : pdp(by[a]);
    document.body.classList.toggle('is-p', k === 'p');
    document.title = (k === 'h' ? 'فساتين سهرة' : k === 'c' ? CN[a] : full(by[a])) + ' | ماقلا';
    $$('#nav a').forEach(x => x.toggleAttribute('aria-current', x.hash === '#/c/' + a));
    if (!keep) scrollTo(0, 0); $('#top').classList.remove('up'); wire();
  }
  addEventListener('hashchange', () => { if (!/^#(\/|$)/.test(location.hash) && location.hash) return; if (route()[0] !== 'c') flt = { size: null, col: null, price: null, sort: 'def' }; draw() });
  let y0 = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) < 8) return; $('#top').classList.toggle('up', y > y0 && y > 160 && innerWidth < 1000); y0 = y }, { passive: true });

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s); let b;
    if (t.matches('dialog')) return close(t);
    if (b = q('[data-close]')) { const d = b.closest('dialog'); close(d); return }
    if (q('dialog a[href^="#"]')) { const h = q('a').hash; if (h === location.hash) close(q('dialog')) }
    if (b = q('[data-open]')) return open(b.dataset.open);
    if (b = q('[data-fav]')) { const id = b.dataset.fav, on = !fav.includes(id); fav = on ? [...fav, id] : fav.filter(x => x !== id); store.set('fav', fav); $$(`[data-fav="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on)); return toast(on ? 'حفظناه في المفضلة' : 'أزلناه من المفضلة') }
    if (b = q('[data-pick]')) { const p = by[b.dataset.pick]; chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null; return open('pick', p) }
    if (b = q('[data-size]')) { chosen = b.dataset.size; const box = b.closest('#szbox'), p = by[(b.closest('dialog,.pdp').querySelector('[data-add]')).dataset.add]; box.classList.remove('err'); $$('.sz', box).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.szn', box).textContent = szNote(p, chosen); if (!b.closest('dialog')) $('#pp').textContent = R(dress(p)); return }
    if (b = q('[data-add]')) {
      const root = b.closest('dialog,.pdp'), box = $('#szbox', root), z = $('.sz[aria-pressed=true]', box)?.dataset.size;
      if (!z) { box.classList.remove('err'); void box.offsetWidth; box.classList.add('err'); $('.szn', box).textContent = 'اختاري المقاس أولاً، ثم أضيفي الفستان.'; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); return $('.sz:not(:disabled)', box).focus({ preventScroll: true }) }
      const h = bag.find(l => l.id === b.dataset.add && l.z === z); h ? h.q = (h.q || 1) + 1 : bag.push({ id: b.dataset.add, z, q: 1 }); store.set('bag', bag); badge(); if (root.matches('dialog')) root.close(); return open('cart')
    }
    if (b = q('[data-rm]')) { bag.splice(+b.dataset.rm, 1); store.set('bag', bag); badge(); return open('cart') }
    if (b = q('[data-q1]')) { const [i, d] = b.dataset.q1.split(':').map(Number); bag[i].q = Math.max(1, (bag[i].q || 1) + d); store.set('bag', bag); badge(); const y = $('#cart .db').scrollTop; open('cart'); $('#cart .db').scrollTop = y; return ($(`[data-q1="${i}:${d}"]:not(:disabled)`) || $(`[data-q1="${i}:1"]`)).focus() }
    if (b = q('[data-reel]')) { const l = $('.reel', b.closest('.rl')), s = l.children[1].offsetLeft - l.children[0].offsetLeft; return l.scrollBy({ left: s * 2 * b.dataset.reel, behavior: 'smooth' }) }
    if (b = q('[data-th]')) { const g = $('.gal ul'), l = g.children[b.dataset.th]; return g.scrollTo({ left: l.offsetLeft - g.children[0].offsetLeft, behavior: 'smooth' }) }
    if (b = q('[data-u]')) { const o = [...$('#fit')].filter(x => x.name).map(x => x.value); const from = unit; unit = b.dataset.u; const d = $('#finder'); d.innerHTML = V.finder();[...$('#fit')].filter(x => x.name).forEach((x, i) => { const v = parseFloat(o[i]); if (v) x.value = from === unit ? v : +(unit === 'cm' ? v * 2.54 : v / 2.54).toFixed(1) }); return }
    if (b = q('[data-use]')) { my = b.dataset.use; store.set('size', my); close($('#finder')); const s = $(`.pdp .sz[data-size="${my}"]:not(:disabled)`); s ? s.click() : 0; return toast(s || route()[0] !== 'p' ? `حفظنا مقاسك ${my}` : `مقاسك ${my} غير متوفر في هذا الفستان`) }
    if (q('[data-clear]')) { flt = { size: null, col: null, price: null, sort: 'def' }; return draw(true) }
    if (b = q('[data-q]')) { $('#q').value = b.dataset.q; return hits(b.dataset.q) }
    if (q('[data-pay]')) toast('نسخة أولية: هنا تنتقل العميلة إلى صفحة الدفع في سلة.');
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') hits(e.target.value) });
  document.addEventListener('change', e => { const t = e.target, k = t.dataset.flt; if (k === 'cat') return void (location.hash = '#/c/' + t.value); if (k) { flt[k] = t.value || null; draw(true); $(`[data-flt=${k}]`).focus({ preventScroll: true }) } if (t.dataset.ls) { bag[+t.dataset.ls].z = t.value; store.set('bag', bag); open('cart') } if (t.id === 'cty' || t.id === 'hc') { city = t.value; store.set('city', city); $('#hc').value = city; if (t.id === 'cty') open('cart'); else toast(`الشحن إلى ${CITY[city][0]}: ${CITY[city][1] ? R(CITY[city][1]) + '، ومجاني من 699 ريال' : 'يحدده المتجر، ومجاني من 699 ريال'}`) } });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'when') {
      const d = +f.dd.value, m = +f.mm.value, t = today(); let y = t.getFullYear(); if (new Date(y, m, d) < t) y++;
      if (new Date(y, m, d).getMonth() !== m) { $('.when output').textContent = `شهر ${MON[m]} لا يصل إلى ${d} يوماً. عدّلي اليوم.`; return }
      ev = [y, m + 1, d].join('-'); store.set('event', ev); $('.when output').textContent = verdict()
    }
    if (f.id === 'fit') {
      const num = s => parseFloat(s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/, '.'));
      const v = [f.b, f.w, f.h].map(i => num(i.value) / (unit === 'cm' ? 2.54 : 1)), out = $('#res');
      if (v.some(x => !(x > 18 && x < 70))) { out.innerHTML = `<div class="res"><p>تأكدي من الأرقام: القياسات هنا ب${unit === 'cm' ? 'السنتيمتر، مثل 92 و72 و98' : 'الإنش، مثل 36 و28 و38'}.</p></div>`; return }
      const K = Object.keys(SZ), idx = v.map((x, i) => K.findIndex(k => SZ[k][i] + .6 >= x)); // سماحية 1.5 سم
      if (idx.includes(-1)) out.innerHTML = `<div class="res"><p>قياساتك أكبر من جدولنا. نفصّل لك الفستان على مقاسك.</p><a class="btn" style="margin-top:12px" href="${WA}" target="_blank" rel="noopener">كلّمينا على الواتساب</a></div>`;
      else { const m = Math.max(...idx), z = K[m], w = idx.indexOf(m); out.innerHTML = `<div class="res"><p>مقاسك في ماقلا</p><b>${z}</b><p>اخترناه حسب ${['الصدر', 'الخصر', 'الأرداف'][w]}، حتى لا يكون ضيقاً عليك.</p><button class="btn" style="margin-top:12px" data-use="${z}">اعتمدي مقاس ${z}</button></div>` }
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });
  $$('dialog').forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); close(d) }));

  $('#nav').innerHTML = [['all', 'كل الفساتين'], ...CATS.filter(c => ['eve', 'eng', 'jal', 'sale'].includes(c[0]))].map(c => `<a href="#/c/${c[0]}">${c[1]}</a>`).join('');
  $('#foot').innerHTML = `<div class="foot-g"><div class="foot-a"><img src="img/logo.webp" alt="ماقلا" width="420" height="276" loading="lazy"><p>علامة سعودية لفساتين السهرات والمناسبات، موثّقة لدى منصة الأعمال.</p></div>
    <div><h3>تسوّقي</h3><ul>${CATS.slice(0, 6).map(c => `<li><a href="#/c/${c[0]}">${c[1]}</a></li>`).join('')}</ul></div>
    <div><h3>مساعدة</h3><ul>${[['الشحن والتوصيل', '/redirect/pages/1625268268'], ['الاستبدال والاسترجاع', '/redirect/pages/2076944751'], ['دليل المقاسات', '/redirect/pages/1029124897'], ['من نحن', '/redirect/pages/155201404'], ['المدونة', '/blog']].map(l => `<li><a href="${SITE + l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul></div>
    <div><h3>تابعينا</h3><ul>${[['واتساب', WA], ['إنستغرام', 'https://www.instagram.com/magla_sa'], ['تيك توك', 'https://tiktok.com/@magla_dresses'], ['سناب شات', 'https://snapchat.com/add/magla_dresses']].map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul></div></div>
    <p class="legal">السجل التجاري 7017601928، الرقم الضريبي 310658617200003. جميع الحقوق محفوظة لعلامة ماقلا.</p>`;
  $('#hc').innerHTML = Object.entries(CITY).map(([k, c]) => `<option value="${k}" ${k === city ? 'selected' : ''}>${c[0]}</option>`).join('');
  badge(); draw();
})();
