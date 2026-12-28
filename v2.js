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
  const CN = Object.fromEntries(CATS.map(c => [c[0], c[1]])); CN.fav = 'المفضلة';
  // دليل مقاسات ماقلا بالإنش: الصدر، الخصر، الأرداف
  const SZ = { XS: [30, 24, 32], S: [32, 26, 34], M: [34, 28, 36], L: [36, 30, 38], XL: [38, 32, 40], XXL: [40, 34, 42], XXXL: [42, 36, 44], XXXXL: [44, 38, 46] };
  const cm = i => Math.round(i * 2.54), FREE = 699, WA = 'https://wa.me/966575869428', SITE = 'https://magla-dresses.com';
  const CITY = { jed: ['جدة', 40], mak: ['مكة', 50], ksa: ['باقي مدن المملكة', null] };
  const COL = [...new Set(P.map(p => p.col))];

  let bag = store.get('bag', []).filter(l => by[l.id]), fav = store.get('fav', []), my = store.get('size', null), ev = store.get('event', ''), city = store.get('city', 'jed');
  let flt = { size: null, col: null, sort: 'def' }, chosen = null;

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
  const card = (p, i = 0) => {
    const a = avail(p), off = p.r > p.p ? Math.round((1 - p.p / p.r) * 100) : 0;
    return `<li class="card rv" style="--d:${i % 4 * 70}ms">${off ? `<span class="off">خصم ${off}%</span>` : ''}${heart(p)}
      <div class="ph"><img src="${im(p.id, 0, 's')}" alt="${full(p)}، ${p.s}" loading="lazy" width="520" height="693">${p.k > 1 ? `<img class="alt" src="${im(p.id, 1, 's')}" alt="" loading="lazy" width="520" height="693">` : ''}</div>
      <h3><a href="#/p/${p.id}">${p.n}</a></h3><p class="ds">${p.s}</p>${price(p)}
      ${a.length <= 2 ? `<p class="low">بقي مقاس ${a.map(z => z[0]).join(' و')} فقط</p>` : ''}
      <button class="add" data-pick="${p.id}" aria-label="اختاري مقاس ${p.n}">اختاري المقاس</button></li>`
  };
  const sizes = (p, sel) => `<div class="szs" role="group" aria-label="المقاسات">${p.z.map(([z, ok, x]) => `<button class="sz" data-size="${z}" aria-pressed="${sel === z}" ${ok ? '' : 'disabled aria-label="' + z + ' نفد"'}><span>${z}</span>${ok && x ? `<small>+${x} ريال</small>` : ''}</button>`).join('')}</div>`;
  const szNote = (p, z) => {
    if (!z) return 'اختاري مقاسك، ونعرض لك قياساته بالسنتيمتر.';
    if (z === 'تفصيل') return 'تفصيل على قياساتك. لا يُستبدل ولا يُسترجع، ونتواصل معك لأخذ القياسات.';
    const s = SZ[z]; return (z === my ? 'هذا مقاسك المحفوظ. ' : '') + (s ? `الصدر ${cm(s[0])} سم، الخصر ${cm(s[1])} سم، الأرداف ${cm(s[2])} سم.` : '');
  };
  const dress = p => p.p + (p.z.find(z => z[0] === chosen)?.[2] || 0);

  /* ---------- الرئيسية ---------- */
  const red = (id, w, h, alt, at = 'loading="lazy"') => `<img src="img/red/${id}.webp" width="${w}" height="${h}" alt="${alt}" ${at}>`;
  const STAR = [['852223900', 1, 980, 1250, 'big'], ['2003031962', 0, 782, 1100, 'tall'], ['221796130', 1, 860, 1250, 'big'], ['1094073018', 1, 460, 1250, 'slim'], ['741653752', 1, 560, 1250, 'slim']];
  function home() {
    const best = P.filter(p => p.c.includes('best')).slice(0, 8), H = by['687013286'], D = by['620960799'], F = by['852223900'];
    return `
    <section class="hero">
      <p class="word" aria-hidden="true" dir="ltr">MAGLA</p>
      <a class="hero-p" href="#/p/${H.id}" aria-label="فستان ${H.n}، ${R(H.p)}">${red(H.id + '-3', 620, 1225, 'عارضة بفستان دوما الأحمر بأكمام طويلة وأهداب تتحرك مع الخطوة', 'fetchpriority="high"')}</a>
      <div class="hero-t"><h1>فستان سهرتك القادمة</h1><p>فساتين مطرّزة للسهرات والخطوبة، وموعد وصولها واضح قبل الطلب.</p>
        <div class="cta"><a class="btn" href="#/c/eve">تسوّقي فساتين السهرة</a><a class="tag" href="#/p/${H.id}">فستان ${H.n}<b>${R(H.p)}</b></a></div></div>
    </section>
    <nav class="strip" aria-label="أقسام مختصرة">${[['eve', 'السهرة'], ['eng', 'الخطوبة'], ['jal', 'الجلابيات'], ['sale', 'العروض']].map(c => `<a href="#/c/${c[0]}">${c[1]}</a>`).join('')}</nav>

    <section class="sec wrap"><div class="art">
      <a class="art-p" href="#/p/${H.id}" tabindex="-1" aria-hidden="true">${red(H.id + '-1', 640, 1025, '')}</a>
      <div class="art-t rv"><h2><span>فنّ</span> الأناقة</h2>
        <p><strong>دوما فستان أحمر من الجبير،</strong> يلتفّ على القوام بقصة أوف شولدر وأكمام طويلة.</p>
        <p>على جانبي التنورة <strong>أهداب طويلة</strong> تنسدل بهدوء، ثم تتحرك مع كل خطوة.</p>
        <p>طوله ${H.len} سم، ومتوفر من XS إلى XXL، <strong>أو بتفصيل على قياساتك.</strong></p>
        <a class="btn" href="#/p/${H.id}">شوفي فستان دوما</a></div></div></section>

    <section class="sec stars"><div class="sh rv"><h2>مختارات ماقلا</h2></div>
      <ul class="reel" tabindex="0" aria-label="مختارات ماقلا، مرّري للجانبين">${STAR.map(([id, k, w, h, c]) => { const p = by[id]; return `<li class="star ${c}"><div class="st"><span class="gh" aria-hidden="true" dir="ltr">MAGLA</span>${red(id + '-' + k, w, h, `${full(p)}، ${p.s}`)}</div><div class="cp"><h3><a href="#/p/${id}">${p.n}</a></h3><p>${p.s}</p><b>${R(p.p)}</b></div></li>` }).join('')}</ul>
      <div class="arw"><button class="ib" data-reel="-1" aria-label="الفستان السابق">${ic('back')}</button><button class="ib" data-reel="1" aria-label="الفستان التالي">${ic('back')}</button></div></section>

    <section class="sec wrap"><div class="sh rv"><h2>الأكثر مبيعاً</h2></div><ul class="grid">${best.map(card).join('')}</ul><div class="more"><a class="btn q" href="#/c/best">كل الأكثر مبيعاً</a></div></section>

    <section class="sec film"><video src="img/film.mp4" poster="${im(F.id)}" muted loop playsinline preload="metadata" aria-label="فستان نظرة أثناء الحركة"></video>
      <div class="film-t rv"><h2>شوفي الهدب وهو يتحرك</h2><p>نظرة: صدر مطرّز بنقوش ملوّنة، وهدب زيتي طويل يمشي معك خطوة بخطوة.</p><a class="btn" href="#/p/${F.id}">شوفي فستان نظرة</a></div></section>

    <section class="sec deal"><span class="gh" aria-hidden="true" dir="ltr">MAGLA</span>
      <a class="deal-p" href="#/p/${D.id}" tabindex="-1" aria-hidden="true">${red(D.id + '-3', 666, 1000, '')}</a>
      <div class="deal-t rv"><h2>رونا، أقل بـ${R(D.r - D.p)}</h2><p>كورسيه ميكادو، ورقبة هالتر من التل، وتنورة بورود جوري وذيل طويل.</p><p class="big"><b>${R(D.p)}</b><del>${n(D.r)}</del></p><a class="btn" href="#/p/${D.id}">شوفي فستان رونا</a><small>المنتجات المخفّضة لا تُستبدل ولا تُسترجع.</small></div></section>

    <section class="sec wrap"><div class="sh rv"><h2>قالوا عن ماقلا</h2><p>من 933 رأياً في المتجر</p></div>
      <ul class="say">${SAY.map((s, i) => `<li class="rv" style="--d:${i * 70}ms"><blockquote>${s[0]}</blockquote><p>${s[1]}، مشترية موثّقة</p></li>`).join('')}</ul><div class="more"><a class="tl" href="${SITE}/testimonials" target="_blank" rel="noopener">اقرئي كل الآراء</a></div></section>

    <section class="why" aria-label="خدمات المتجر"><ul class="wrap">
      ${[['truck', 'شحن مجاني', 'للطلبات من 699 ريال'], ['fit', 'جرّبيه عند الباب', 'المندوب ينتظرك في جدة ومكة'], ['split', 'قسّميها على 4', 'مع تابي وتمارا'], ['seal', 'متجر موثّق', 'لدى منصة الأعمال السعودية']].map((w, i) => `<li class="rv" style="--d:${i * 70}ms">${ic(w[0])}<h3>${w[1]}</h3><p>${w[2]}</p></li>`).join('')}</ul></section>

    <section class="when"><h2>متى مناسبتك؟</h2><p>اكتبي التاريخ ونقول لك إن كان الفستان يصل قبلها.</p>
      <form id="when"><select name="dd" aria-label="اليوم" required><option value="">اليوم</option>${Array.from({ length: 31 }, (_, i) => `<option ${evd()?.getDate() === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select name="mm" aria-label="الشهر" required><option value="">الشهر</option>${MON.map((m, i) => `<option value="${i}" ${evd()?.getMonth() === i ? 'selected' : ''}>${m}</option>`).join('')}</select><button class="btn">تأكدي</button></form><output aria-live="polite">${verdict()}</output></section>`;
  }
  // آراء منشورة في صفحة آراء العملاء بالمتجر
  const SAY = [['الفستان جدا جميل ووصلني نفس ماهو بالصوره بالضبط', 'امجاد'], ['الفستان رهيب زي الصوره والمقاس مضبوط', 'رحاب'], ['ماتوقعت ابدًا صراحة فخم ويسوا دبلات السعر', 'بشرى']];

  /* ---------- القسم ---------- */
  function listFor(c) {
    let l = c === 'fav' ? P.filter(p => fav.includes(p.id)) : P.filter(p => p.c.includes(c));
    if (flt.size) l = l.filter(p => p.z.some(z => z[0] === flt.size && z[1]));
    if (flt.col) l = l.filter(p => p.col === flt.col);
    if (flt.sort === 'lo') l = [...l].sort((a, b) => a.p - b.p); if (flt.sort === 'hi') l = [...l].sort((a, b) => b.p - a.p);
    if (flt.sort === 'def') l = [...l].sort((a, b) => (avail(b).length > 2) - (avail(a).length > 2)); // المتوفر أولاً
    return l;
  }
  const count = k => k === 1 ? 'فستان واحد' : k === 2 ? 'فستانان' : k <= 10 ? k + ' فساتين' : k + ' فستاناً';
  function cat(c) {
    const l = listFor(c), on = [flt.size, flt.col].filter(Boolean).length;
    return `<div class="wrap"><div class="ph1"><h1>${CN[c]}</h1><p>${count(l.length)}${c === 'sale' ? '. المنتجات المخفّضة لا تُستبدل ولا تُسترجع' : ''}</p></div>
      <div class="tools"><button class="chip" data-open="filter">تصفية${on ? ` (${on})` : ''}</button><nav class="chips" aria-label="الأقسام">${CATS.map(x => `<a class="chip" href="#/c/${x[0]}" ${x[0] === c ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</nav></div>
      ${l.length ? `<ul class="grid">${l.map(card).join('')}</ul>` : `<div class="none"><h2>${c === 'fav' && !on ? 'ما حفظتِ فساتين بعد' : 'لا يوجد فستان بهذه المواصفات'}</h2><p>${c === 'fav' && !on ? 'اضغطي على القلب فوق أي فستان ليظهر هنا.' : 'جرّبي لوناً أو مقاساً آخر.'}</p>${on ? '<button class="btn" data-clear>إلغاء التصفية</button>' : '<a class="btn" href="#/c/eve">فساتين السهرة</a>'}</div>`}</div>`;
  }

  /* ---------- صفحة الفستان ---------- */
  function pdp(p) {
    chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null;
    const sale = p.r > p.p, near = P.filter(x => x.id !== p.id && x.c[0] === p.c[0] && (x.col === p.col || x.c.some(c => c !== 'eve' && c !== 'new' && p.c.includes(c)))).slice(0, 4);
    return `<article class="pdp">
      <div class="gal"><a class="ib bk" href="#/c/${p.c[0]}" aria-label="رجوع إلى ${CN[p.c[0]]}">${ic('back')}</a>${heart(p)}<ul tabindex="0" aria-label="صور ${full(p)}">${Array.from({ length: p.k }, (_, k) => `<li><img src="${im(p.id, k)}" alt="${full(p)}، صورة ${k + 1} من ${p.k}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} width="1000" height="1333"></li>`).join('')}</ul><span class="num" aria-hidden="true">1 من ${p.k}</span></div>
      <div class="inf">
        <div class="t1"><div><h1>${full(p)}</h1><p class="ds">${p.s}</p></div><div>${price(p)}</div></div>
        <p class="pay">أو 4 دفعات، كل دفعة ${n(p.p / 4)} ريال مع تابي أو تمارا</p>
        <div id="szbox"><div class="szh"><h2>المقاس</h2><button data-open="finder">${ic('tape')}اعرفي مقاسك بالسنتيمتر</button></div>${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>
        ${sale ? '<p class="warn">هذا الفستان مخفّض، فلا يُستبدل ولا يُسترجع. تأكدي من المقاس قبل الطلب.</p>' : ''}
        <div class="buy"><p><b id="pp">${R(dress(p))}</b><small>${p.p >= FREE ? 'الشحن مجاني' : 'جدة 40، مكة 50'}</small></p><button class="btn" data-add="${p.id}">أضيفي للسلة</button></div>
        <div class="dlv"><h2>متى يصلك؟</h2><p>لو طلبتِ اليوم: بين <strong>${fd(early())}</strong> و<strong>${fd(late())}</strong>.</p>${ev ? `<p>${verdict(sale)}</p>` : ''}
          <dl><div><dt>الشحن إلى جدة</dt><dd>${p.p >= FREE ? 'مجاني' : R(40)}</dd></div><div><dt>الشحن إلى مكة</dt><dd>${p.p >= FREE ? 'مجاني' : R(50)}</dd></div>${sale ? '' : '<div><dt>استبدال المقاس</dt><dd>خلال يومين من الاستلام</dd></div><div><dt>رسوم الاستبدال</dt><dd>35 مع المندوب، 60 لباقي المدن</dd></div>'}</dl></div>
        <div class="about"><h2>عن الفستان</h2><p>${p.d}</p><dl class="spec">${p.len ? `<dt>الطول</dt><dd>${p.len} سم</dd>` : ''}<dt>اللون</dt><dd>${p.col}</dd><dt>العارضة تلبس</dt><dd>مقاس S</dd><dt>العناية</dt><dd>بخار بحرارة منخفضة، ويُجفف بالتعليق</dd></dl></div>
        <p class="ask"><a class="tl" href="${WA}" target="_blank" rel="noopener">محتارة في المقاس؟ كلّمينا على الواتساب</a></p>
      </div></article>
      ${near.length ? `<section class="sec wrap"><div class="sh"><h2>قد يعجبك أيضاً</h2></div><ul class="grid">${near.map(card).join('')}</ul></section>` : ''}`;
  }

  /* ---------- النوافذ ---------- */
  const head = t => `<div class="dh"><h2>${t}</h2><button class="ib" data-close aria-label="إغلاق">${ic('x')}</button></div>`;
  const V = {
    menu: () => head('الأقسام') + `<div class="db"><nav class="mn">${CATS.map(c => `<a href="#/c/${c[0]}"><img src="img/${c[2]}s.webp" alt="" width="56" height="68"><span>${c[1]}<small>${count(P.filter(p => p.c.includes(c[0])).length)}</small></span></a>`).join('')}</nav><nav class="mx" aria-label="روابط"><a href="#/c/fav">المفضلة</a><a href="${SITE}/redirect/pages/1625268268" target="_blank" rel="noopener">الشحن والتوصيل</a><a href="${SITE}/redirect/pages/2076944751" target="_blank" rel="noopener">الاستبدال والاسترجاع</a><a href="${WA}" target="_blank" rel="noopener">تواصلي معنا على الواتساب</a></nav></div>`,
    search: () => head('بحث') + `<div class="db wrap" style="width:100%"><div class="sf">${ic('search')}<input type="search" id="q" placeholder="اسم الفستان أو لونه أو قماشه" aria-label="بحث" autocomplete="off"></div><div class="chips" style="margin:12px 0">${COL.map(c => `<button class="chip" data-q="${c}">${c}</button>`).join('')}</div><div id="hits" aria-live="polite"></div></div>`,
    filter: () => head('تصفية وترتيب') + `<div class="db"><div class="fg"><h3>المقاس المتوفر</h3><div>${Object.keys(SZ).map(z => `<button class="chip" data-f="size:${z}" aria-pressed="${flt.size === z}">${z}</button>`).join('')}</div></div><div class="fg"><h3>اللون</h3><div>${COL.map(z => `<button class="chip" data-f="col:${z}" aria-pressed="${flt.col === z}">${z}</button>`).join('')}</div></div><div class="fg"><h3>الترتيب</h3><div>${[['def', 'المتوفر أولاً'], ['lo', 'الأقل سعراً'], ['hi', 'الأعلى سعراً']].map(z => `<button class="chip" data-f="sort:${z[0]}" aria-pressed="${flt.sort === z[0]}">${z[1]}</button>`).join('')}</div></div></div><div class="df"><button class="btn wide" data-close>اعرضي ${count(listFor(route()[1] || 'eve').length)}</button></div>`,
    pick: p => head('اختاري المقاس') + `<div class="db"><div class="pk"><img src="${im(p.id, 0, 's')}" alt=""><div><h3>${full(p)}</h3><p class="ds">${p.s}</p>${price(p)}</div></div><div id="szbox">${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>${p.r > p.p ? '<p class="warn">مخفّض، فلا يُستبدل ولا يُسترجع.</p>' : ''}</div><div class="df"><button class="btn wide" data-add="${p.id}">أضيفي للسلة</button></div>`,
    finder: () => head('اعرفي مقاسك') + `<div class="db"><p>قيسي بشريط القياس فوق ملابس خفيفة، والشريط غير مشدود.</p><div class="un" role="group" aria-label="وحدة القياس"><button data-u="cm" aria-pressed="${unit === 'cm'}">سنتيمتر</button><button data-u="in" aria-pressed="${unit === 'in'}">إنش</button></div>
      <form id="fit"><div class="ms">${[['b', 'الصدر', 'أعرض نقطة'], ['w', 'الخصر', 'فوق السرّة بقليل'], ['h', 'الأرداف', 'أعرض نقطة']].map(m => `<label>${m[1]}<small>${m[2]}</small><input name="${m[0]}" inputmode="decimal" autocomplete="off" required></label>`).join('')}</div><button class="btn wide" style="margin-top:14px">احسبي مقاسي</button></form><div id="res" aria-live="polite"></div>
      <details><summary>جدول المقاسات كاملاً</summary>${table()}</details></div>`,
    cart: () => {
      if (!bag.length) return head('سلتك') + `<div class="db none"><h2 style="font-size:1.25rem">سلتك فارغة</h2><p>ابدئي من الأكثر مبيعاً.</p><a class="btn" href="#/c/best">الأكثر مبيعاً</a></div>`;
      const sub = bag.reduce((s, l) => s + unitP(l), 0), left = FREE - sub, sh = left <= 0 ? 0 : CITY[city][1];
      return head(`سلتك (${bag.length})`) + `<div class="db"><div class="free" style="--w:${Math.min(100, sub / FREE * 100)}%">${left > 0 ? `باقي لك ${R(left)} على الشحن المجاني` : 'الشحن مجاني لطلبك'}<i></i></div>
        ${bag.map((l, i) => { const p = by[l.id]; return `<div class="ln"><a href="#/p/${p.id}"><img src="${im(p.id, 0, 's')}" alt="${full(p)}"></a><div><div class="r"><div><h3>${p.n}</h3><p class="ds" style="font-size:var(--s);color:var(--mute)">${p.s}</p></div><b>${R(unitP(l))}</b></div><div class="r" style="align-items:center;margin-top:6px"><select data-ls="${i}" aria-label="مقاس ${p.n}">${avail(p).map(z => `<option value="${z[0]}" ${z[0] === l.z ? 'selected' : ''}>${z[0] === 'تفصيل' ? '' : 'مقاس '}${z[0]}${z[2] ? ` (+${z[2]})` : ''}</option>`).join('')}</select><button class="rm" data-rm="${i}">حذف</button></div>${p.r > p.p ? '<p class="no">مخفّض: لا يُستبدل ولا يُسترجع</p>' : ''}</div></div>` }).join('')}
        <p style="font-size:var(--s);margin-top:8px">يصلك بين ${fd(early())} و${fd(late())}.</p></div>
        <div class="df"><div class="sum"><div><span>الفساتين</span><span>${R(sub)}</span></div><div><label for="cty">الشحن إلى</label><select id="cty">${Object.entries(CITY).map(([k, c]) => `<option value="${k}" ${k === city ? 'selected' : ''}>${c[0]}</option>`).join('')}</select><span>${sh === 0 ? 'مجاني' : sh == null ? 'يحدده المتجر' : R(sh)}</span></div><div class="tt"><span>الإجمالي</span><span>${sh == null ? R(sub) + ' + الشحن' : R(sub + sh)}</span></div></div><button class="btn wide" data-pay>إتمام الطلب</button><p class="nt">بدون تسجيل حساب</p></div>`;
    }
  };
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
  function badge() { const c = $('#cnt'); c.textContent = bag.length; c.hidden = !bag.length; $('[data-open=cart]').setAttribute('aria-label', `السلة، ${bag.length ? count(bag.length) : 'فارغة'}`) }

  /* ---------- التنقل ---------- */
  const route = () => { const m = location.hash.match(/^#\/([cp])\/(\w+)/); return m && (m[1] === 'p' ? by[m[2]] : CN[m[2]]) ? [m[1], m[2]] : ['h'] };
  function wire() {
    const o = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(e => o ? o.observe(e) : e.classList.add('on'));
    const L = $('.reel'); if (L) {
      const S = [...L.children]; let f = 0;
      const mark = () => { f = 0; const c = L.getBoundingClientRect(), m = c.left + c.width / 2, d = S.map(s => { const b = s.getBoundingClientRect(); return Math.abs(b.left + b.width / 2 - m) }), i = d.indexOf(Math.min(...d)); S.forEach((s, k) => { s.classList.toggle('mid', k === i); s.classList.toggle('near', Math.abs(k - i) === 1) }) };
      L.addEventListener('scroll', () => f ||= requestAnimationFrame(mark), { passive: true });
      if (innerWidth >= 1000) { const b = S[2].getBoundingClientRect(), c = L.getBoundingClientRect(); L.scrollLeft += b.left + b.width / 2 - c.left - c.width / 2 } mark();
    }
    const v = $('.film video'); if (v && !matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => { }) : v.pause()).observe(v);
    const g = $('.gal ul'); if (g) g.addEventListener('scroll', () => { $('.gal .num').textContent = `${Math.round(Math.abs(g.scrollLeft) / g.clientWidth) + 1} من ${g.children.length}` }, { passive: true });
    $('.chips [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function draw(keep) {
    const [k, a] = route(); $$('dialog[open]').forEach(d => d.close());
    $('#main').innerHTML = k === 'h' ? home() : k === 'c' ? cat(a) : pdp(by[a]);
    document.body.classList.toggle('is-p', k === 'p');
    document.title = (k === 'h' ? 'فساتين سهرة' : k === 'c' ? CN[a] : full(by[a])) + ' | ماقلا';
    $$('#nav a').forEach(x => x.toggleAttribute('aria-current', x.hash === '#/c/' + a));
    if (!keep) scrollTo(0, 0); $('#top').classList.remove('up'); $('#top').classList.toggle('fill', scrollY > 40 || k !== 'h'); wire();
  }
  addEventListener('hashchange', () => { if (!/^#(\/|$)/.test(location.hash) && location.hash) return; if (route()[0] !== 'c') flt = { size: null, col: null, sort: 'def' }; draw() });
  let y0 = 0; addEventListener('scroll', () => { const y = scrollY; $('#top').classList.toggle('fill', y > 40 || route()[0] !== 'h'); if (Math.abs(y - y0) < 8) return; $('#top').classList.toggle('up', y > y0 && y > 160 && innerWidth < 1000); y0 = y }, { passive: true });

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s); let b;
    if (t.matches('dialog')) return close(t);
    if (b = q('[data-close]')) { const d = b.closest('dialog'); if (d.id === 'filter') draw(true); else close(d); return }
    if (q('dialog a[href^="#"]')) { const h = q('a').hash; if (h === location.hash) close(q('dialog')) }
    if (b = q('[data-open]')) return open(b.dataset.open);
    if (b = q('[data-fav]')) { const id = b.dataset.fav, on = !fav.includes(id); fav = on ? [...fav, id] : fav.filter(x => x !== id); store.set('fav', fav); $$(`[data-fav="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on)); return toast(on ? 'حفظناه في المفضلة' : 'أزلناه من المفضلة') }
    if (b = q('[data-reel]')) { const L = $('.reel'), s = L.children[1].offsetLeft - L.children[0].offsetLeft; return L.scrollBy({ left: s * b.dataset.reel, behavior: 'smooth' }) }
    if (b = q('[data-pick]')) { const p = by[b.dataset.pick]; chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null; return open('pick', p) }
    if (b = q('[data-size]')) { chosen = b.dataset.size; const box = b.closest('#szbox'), p = by[(b.closest('dialog,.pdp').querySelector('[data-add]')).dataset.add]; box.classList.remove('err'); $$('.sz', box).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.szn', box).textContent = szNote(p, chosen); if (!b.closest('dialog')) $('#pp').textContent = R(dress(p)); return }
    if (b = q('[data-add]')) {
      const root = b.closest('dialog,.pdp'), box = $('#szbox', root), z = $('.sz[aria-pressed=true]', box)?.dataset.size;
      if (!z) { box.classList.remove('err'); void box.offsetWidth; box.classList.add('err'); $('.szn', box).textContent = 'اختاري المقاس أولاً، ثم أضيفي الفستان.'; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); return $('.sz:not(:disabled)', box).focus({ preventScroll: true }) }
      bag.push({ id: b.dataset.add, z }); store.set('bag', bag); badge(); if (root.matches('dialog')) root.close(); return open('cart')
    }
    if (b = q('[data-rm]')) { bag.splice(+b.dataset.rm, 1); store.set('bag', bag); badge(); return open('cart') }
    if (b = q('[data-u]')) { const o = [...$('#fit')].filter(x => x.name).map(x => x.value); const from = unit; unit = b.dataset.u; const d = $('#finder'); d.innerHTML = V.finder();[...$('#fit')].filter(x => x.name).forEach((x, i) => { const v = parseFloat(o[i]); if (v) x.value = from === unit ? v : +(unit === 'cm' ? v * 2.54 : v / 2.54).toFixed(1) }); return }
    if (b = q('[data-use]')) { my = b.dataset.use; store.set('size', my); close($('#finder')); const s = $(`.pdp .sz[data-size="${my}"]:not(:disabled)`); s ? s.click() : 0; return toast(s || route()[0] !== 'p' ? `حفظنا مقاسك ${my}` : `مقاسك ${my} غير متوفر في هذا الفستان`) }
    if (b = q('[data-f]')) { const [k, v] = b.dataset.f.split(':'); flt[k] = k !== 'sort' && flt[k] === v ? null : v; const s = $('#filter .db').scrollTop; $('#filter').innerHTML = V.filter(); $('#filter .db').scrollTop = s; return $(`[data-f="${k}:${v}"]`).focus() }
    if (q('[data-clear]')) { flt = { size: null, col: null, sort: 'def' }; return draw(true) }
    if (b = q('[data-q]')) { $('#q').value = b.dataset.q; return hits(b.dataset.q) }
    if (q('[data-pay]')) toast('نسخة أولية: هنا تنتقل العميلة إلى صفحة الدفع في سلة.');
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') hits(e.target.value) });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset.ls) { bag[+t.dataset.ls].z = t.value; store.set('bag', bag); open('cart') } if (t.id === 'cty') { city = t.value; store.set('city', city); open('cart') } });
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
  $$('dialog').forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); d.id === 'filter' ? draw(true) : close(d) }));

  $('#nav').innerHTML = CATS.filter(c => ['eve', 'new', 'eng', 'midi', 'jal', 'sale'].includes(c[0])).map(c => `<a href="#/c/${c[0]}">${c[1]}</a>`).join('');
  $('#foot').innerHTML = `<div class="foot-g"><div class="foot-a"><img src="img/logo.webp" alt="ماقلا" width="420" height="276" loading="lazy"><p>علامة سعودية لفساتين السهرات والمناسبات، موثّقة لدى منصة الأعمال.</p></div>
    <div><h3>تسوّقي</h3><ul>${CATS.slice(0, 6).map(c => `<li><a href="#/c/${c[0]}">${c[1]}</a></li>`).join('')}</ul></div>
    <div><h3>مساعدة</h3><ul>${[['الشحن والتوصيل', '/redirect/pages/1625268268'], ['الاستبدال والاسترجاع', '/redirect/pages/2076944751'], ['دليل المقاسات', '/redirect/pages/1029124897'], ['من نحن', '/redirect/pages/155201404'], ['المدونة', '/blog']].map(l => `<li><a href="${SITE + l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul></div>
    <div><h3>تابعينا</h3><ul>${[['واتساب', WA], ['إنستغرام', 'https://www.instagram.com/magla_sa'], ['تيك توك', 'https://tiktok.com/@magla_dresses'], ['سناب شات', 'https://snapchat.com/add/magla_dresses']].map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul></div></div>
    <p class="legal">السجل التجاري 7017601928، الرقم الضريبي 310658617200003. جميع الحقوق محفوظة لعلامة ماقلا.</p>`;
  badge(); draw();
})();
