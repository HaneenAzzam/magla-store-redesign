(() => {
  const P = window.MAGLA, by = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('magla-' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('magla-' + k, JSON.stringify(v)) } catch { } } };
  document.documentElement.classList.add('js');

  /* ---------- بيانات المتجر ---------- */
  // ترتيب الأقسام كما طلبته صاحبة المتجر، ثم الأقسام الإضافية
  const SUB = { eve: ['long', 'midi'] }, MAIN = ['eve', 'naim', 'jal', 'eid', 'sale'];
  const CATS = [
    ['eve', 'فساتين سهرة', '852223900-1'], ['naim', 'فساتين ناعمة', '2013857411-1'], ['jal', 'جلابيات', '364606712-1'], ['eid', 'أطقم العيد', '1128641307-1'], ['sale', 'العروض والتخفيضات', '620960799-0'],
    ['new', 'وصل حديثاً', '1480092490-1'], ['best', 'الأكثر مبيعاً', '1829927516-0'], ['eng', 'خطوبة', '741653752-0'], ['mat', 'فساتين حوامل', '1997586975-0']];
  const SUBN = { long: ['فساتين سهرة طويلة', '1829927516-0'], midi: ['فساتين سهرة ميدي', '425022835-1'] };
  P.forEach(p => { const a = k => p.c.includes(k) || p.c.push(k); if (p.c.includes('eve') && !p.c.includes('midi')) a('long'); if (p.c.includes('midi')) a('eve'); if (['1368692734', '1123138634'].includes(p.id)) a('naim'); if (p.id === '1128641307') p.c.unshift('eid') });
  const CN = Object.fromEntries(CATS.map(c => [c[0], c[1]])); for (const k in SUBN) CN[k] = SUBN[k][0]; CN.fav = 'المفضلة'; CN.all = 'كل الفساتين';
  // دليل مقاسات ماقلا بالإنش: الصدر، الخصر، الأرداف
  const SZ = { XS: [30, 24, 32], S: [32, 26, 34], M: [34, 28, 36], L: [36, 30, 38], XL: [38, 32, 40], XXL: [40, 34, 42], XXXL: [42, 36, 44], XXXXL: [44, 38, 46] };
  const cm = i => Math.round(i * 2.54), FREE = 699, WA = 'https://wa.me/966575869428', SITE = 'https://magla-dresses.com';
  const CITY = { jed: ['جدة', 40], mak: ['مكة', 50], ksa: ['باقي مدن المملكة', null] };
  const VID = window.MAGLA_VID, MUTE = '852223900'; // فيديو نظرة بلا صوت
  const COL = [...new Set(P.map(p => p.col))];

  let bag = store.get('bag', []).filter(l => by[l.id]), fav = store.get('fav', []), my = store.get('size', null), ev = store.get('event', ''), city = store.get('city', 'jed');
  let flt = { size: null, col: null, price: null, sort: 'def' }, chosen = null;

  const n = x => x.toLocaleString('en-US'), R = x => `${n(x)} ريال`, ic = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;
  const im = (id, k = 0, s = '') => `img/${id}-${k}${s}.webp`;
  const price = p => `<p class="pr"><span>${R(p.p)}</span>${p.r > p.p ? `<del>${n(p.r)}</del>` : ''}</p>`;
  const avail = p => p.z.filter(z => z[1]);
  const full = p => (/^(جلابية|طقم)/.test(p.n) ? '' : 'فستان ') + p.n;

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
  const HEX = { 'أحمر': '#B5121F', 'أسود': '#1A1A1A', 'أبيض': '#F4F0E8', 'بيج': '#D9C6A8', 'أخضر': '#6B7848', 'وردي': '#E3A7B2', 'أزرق': '#5C7FA8', 'بني': '#5B3A2B', 'أصفر': '#EFD98A', 'بنفسجي': '#4B2A55' };
  // لون أدق من وصف الفستان، لأن الكحلي والتيفاني كلاهما مصنّف أزرق
  const FINE = [['زيتي', '#6B7848'], ['كحلي', '#1E2A44'], ['تيفاني', '#9CC3C0'], ['برغندي', '#6A1226'], ['برقندي', '#6A1226'], ['لحمي', '#D9B69C'], ['كريمي', '#EFE3CB'], ['أوف وايت', '#F4F0E8'], ['زيتي', '#6B7848'], ['بترولي', '#1C5A72'], ['سماوي', '#8FB4D1'], ['نيلي', '#2239B8'], ['فستقي', '#C5CC9A'],  ['برتقالي', '#B9502B']];
  const tint = p => (FINE.find(f => p.s.includes(f[0])) || [0, HEX[p.col] || '#ddd'])[1];
  const cut = p => p.r > p.p ? Math.round((1 - p.p / p.r) * 100) : 0;
  const count = k => k === 1 ? 'فستان واحد' : k === 2 ? 'فستانان' : k <= 10 ? k + ' فساتين' : k + ' فستاناً';
  const inC = c => P.filter(p => p.c.includes(c));
  const UNIT = { jal: ['جلابية واحدة', 'جلابيتان', 'جلابيات', 'جلابية'], eid: ['طقم واحد', 'طقمان', 'أطقم', 'طقماً'] };
  const cnt = (c, k = inC(c).length) => { const u = UNIT[c]; return !u ? count(k) : k < 3 && k ? u[k - 1] : `${k} ${k <= 10 ? u[2] : u[3]}` };
  const card = (p, i = 0) => {
    const a = avail(p), off = cut(p);
    return `<li class="card rv" style="--d:${i % 4 * 70}ms"><div class="ph"><img src="${im(p.id, 0, 's')}" alt="${full(p)}، ${p.s}" loading="lazy" width="520" height="650">${p.k > 1 ? `<img class="alt" src="${im(p.id, 1, 's')}" alt="" loading="lazy" width="520" height="650">` : ''}${off ? `<span class="bg off">خصم ${off}%</span>` : p.c.includes('new') && route()[1] !== 'new' ? '<span class="bg">جديد</span>' : ''}</div>${heart(p)}<button class="ib pk1" data-pick="${p.id}" aria-label="اختاري مقاس ${p.n}">${ic('bag')}</button>
      <h3><a href="#/p/${p.id}">${p.n}</a></h3>${price(p)}<p class="ds"><i style="background:${tint(p)}"></i>${p.s}</p>${a.length <= 2 && p.z.length > 2 ? `<p class="low">بقي مقاس ${a.map(z => z[0]).join(' و')} فقط</p>` : ''}</li>`
  };
  // صف فستان صغير: صورة واسم وسعر وزر إضافة
  const mini = p => `<div class="mini"><a href="#/p/${p.id}"><img src="${im(p.id, 0, 's')}" alt="" loading="lazy" width="80" height="100"><span><b>${p.n}</b><small>${p.s}</small>${price(p)}</span></a><button class="ib dk" data-pick="${p.id}" aria-label="اختاري مقاس ${p.n}">${ic('plus')}</button></div>`;
  const sizes = (p, sel) => `<div class="szs" role="group" aria-label="المقاسات">${p.z.map(([z, ok, x]) => `<button class="sz" data-size="${z}" aria-pressed="${sel === z}" ${ok ? '' : 'disabled aria-label="' + z + ' نفد"'}><span>${z}</span>${ok && x ? `<small>+${x} ريال</small>` : ''}</button>`).join('')}</div>`;
  const szNote = (p, z) => {
    if (!z) return 'اختاري مقاسك، ونعرض لك قياساته بالسنتيمتر.';
    if (z === 'تفصيل') return 'تفصيل على قياساتك. لا يُستبدل ولا يُسترجع، ونتواصل معك لأخذ القياسات.';
    const s = SZ[z]; return (z === my ? 'هذا مقاسك المحفوظ. ' : '') + (s ? `الصدر ${cm(s[0])} سم، الخصر ${cm(s[1])} سم، الأرداف ${cm(s[2])} سم.` : '');
  };
  const dress = p => p.p + (p.z.find(z => z[0] === chosen)?.[2] || 0);
  // شريط أفقي: بطاقات، وخط تقدّم، وسهمان على اللابتوب
  const reel = (items, cls = '', label = '') => `<div class="rl ${cls}"><ul class="reel" tabindex="0" aria-label="${label}">${items}</ul><div class="pgr"><p class="pg" aria-hidden="true"><i></i></p><button class="ib ar" data-reel="-1" aria-label="السابق">${ic('go')}</button><button class="ib ar" data-reel="1" aria-label="التالي">${ic('go')}</button></div></div>`;
  const hd = (t, s = '', a = '', c = '') => `<div class="hd rv ${c}"><div><h2>${t}</h2>${s && `<p>${s}</p>`}</div>${a}</div>`;
  const pill = (h, t) => `<a class="btn o" href="${h}">${t}</a>`;
  const mq = (l, c) => `<div class="mq ${c}"><div>${[0, 1].map(k => `<ul ${k ? 'aria-hidden="true"' : ''}>${[...l, ...l].map((x, i) => `<li ${i >= l.length ? 'aria-hidden="true"' : ''}>${x}</li>`).join('')}</ul>`).join('')}</div></div>`;

  /* ---------- الرئيسية ---------- */
  // الترتيب: وضوح، ثم إعجاب، ثم إزالة التردد، ثم من لم تختر بعد
  const SL = [['852223900', 'فساتين سهرة لأجمل لحظاتك', 'all', 'طويلة وميدي وناعمة، وجلابيات للعيد'], ['2003031962', 'مخمل وذهب لليلة كبيرة', 'eve'], ['1831896519', 'إطلالة خطوبتك تبدأ هنا', 'eng']];
  const TINT = { 'أحمر': '687013286-1', 'أخضر': '852223900-1', 'أسود': '2003031962-1', 'أبيض': '1831896519-1', 'بيج': '221796130-1', 'وردي': '741653752-1', 'أصفر': '1480092490-1', 'أزرق': '2109545017-0', 'بني': '1750397130-1', 'بنفسجي': '1722716527-0' };
  const FB = ['1829927516', '475275068', '540639496'];
  let fb = FB[0];
  // تبويبات الأقسام
  const DIM = { eve: '221796130-4', naim: '802043704-3', jal: '1847376537-4', eng: '1831896519-1', mat: '1997586975-0' };
  let tabC = 'eve';
  const tabP = c => `<a class="bn" href="#/c/${c}"><img src="img/${DIM[c]}.webp" alt="" loading="lazy" width="1000" height="1250"><span><b>${CN[c]}</b><small>${cnt(c)}<em>عرض الكل</em></small></span></a>${reel((inC(c).length > 4 ? inC(c).filter(p => !DIM[c].startsWith(p.id)) : inC(c)).slice(0, 8).map((p, i) => card(p, i)).join(''), 'c2', CN[c])}`;
  const cmp = id => { const p = by[id]; return `<div class="cmp" style="--x:50%"><img src="${im(id, 1)}" alt="${full(p)} من الخلف" loading="lazy" width="1000" height="1250"><img class="fr" src="${im(id, 0)}" alt="${full(p)} من الأمام" loading="lazy" width="1000" height="1250"><span class="tg a">من الأمام</span><span class="tg b">من الخلف</span><i>${ic('swap')}</i><input type="range" min="0" max="100" value="50" aria-label="حرّكي لرؤية ${full(p)} من الأمام والخلف"></div>` };
  const FAQ = [
    ['كيف أعرف مقاسي؟', 'قيسي الصدر والخصر والأرداف بالسنتيمتر، واكتبيها في <button class="lk" data-open="finder">حاسبة المقاس</button>. نعطيك المقاس المناسب من جدول ماقلا.'],
    ['متى يصل الفستان؟', 'التجهيز من يومين إلى 4 أيام عمل عدا الجمعة، ثم التوصيل من 3 إلى 6 أيام. الموعد المتوقع مكتوب في صفحة كل فستان.'],
    ['كم تكلفة الشحن؟', 'مجاني للطلبات من 699 ريال. وأقل من ذلك: جدة 40 ريال، ومكة 50 ريال.'],
    ['هل أقدر أستبدل المقاس؟', 'نعم، خلال يومين من الاستلام. الرسوم 35 ريال مع المندوب، و60 ريال لباقي المدن. الفساتين المخفّضة والتفصيل لا تُستبدل ولا تُسترجع.'],
    ['هل تفصّلون على القياس؟', 'نعم في الفساتين التي يظهر بين مقاساتها خيار تفصيل. نتواصل معك بعد الطلب لأخذ القياسات.']];
  // آراء منشورة في صفحة آراء العملاء بالمتجر، وكل صورة هي صورة حساب صاحبة الرأي
  const SAY = [['رهييبه القطعه نفس الصور و احلى ما شاء الله و الخامه ثقيله و التطريز متقن', 'لمياء', 'lamia'], ['يجنن روعه اللي ملكتها قريب تاخذه', 'امتنان', 'emtnan'], ['متجر رائع صراحه الله يسعدكم تجواب سريع والفستان يهبل والتغليف يهبل فخم', 'خلود', 'khulud'], ['شكل وخامة الفستان مرره حلوه', 'منار', 'manar'], ['خيال خامه وجوده بعتمدكم لكل مناسباتي حقيقي', 'هدى', 'huda'], ['المتجر سهل الاستخدام وجميل والفساتين نفس الصور تماما', 'نسيم', 'naseem']];
  function home() {
    const fresh = ['741653752', '1480092490', '1883704942', '1094073018', '221796130', '1785932244', '1334977317', '463883287'].map(i => by[i]), best = ['1829927516', '475275068', '864327938', '1360500697'].map(i => by[i]), sale = inC('sale').sort((a, b) => cut(b) - cut(a));
    return `
    <section class="hero" aria-label="أحدث الإطلالات">${SL.map(([id, t, c, s], i) => `<div class="sl${i ? '' : ' on'}" ${i ? 'inert' : ''}>${[1, 0, 2].map(k => `<img class="k${k}" src="${im(id, k)}" alt="${k ? '' : full(by[id])}" width="1000" height="1250" ${i ? 'loading="lazy"' : k ? '' : 'fetchpriority="high"'}>`).join('')}<div class="tx">${i ? `<h2>${t}</h2>` : `<h1>${t}</h1>`}<p>${s || `${full(by[id])}، ${R(by[id].p)}`}</p><a class="btn w" href="#/c/${c}">${c === 'all' ? 'تسوّقي الآن' : 'شوفي ' + CN[c]}</a></div></div>`).join('')}
      <div class="hp"><button class="ib" data-hero="-1" aria-label="الإطلالة السابقة">${ic('go')}</button><a href="#/p/${SL[0][0]}">${full(by[SL[0][0]])}</a><button class="ib" data-hero="1" aria-label="الإطلالة التالية">${ic('go')}</button><button class="ib" data-hstop aria-label="إيقاف التبديل">${ic('pause')}</button></div></section>

    <nav class="cir" aria-label="الأقسام"><ul>${[['eid', '1128641307-1'], ['long', '852223900-1'], ['midi', '425022835-1'], ['naim', '2013857411-1'], ['mat', '1997586975-0'], ['jal', '364606712-1']].map(c => `<li><a href="#/c/${c[0]}"><span><img src="img/${c[1]}s.webp" alt="" width="140" height="140"></span>${CN[c[0]]}</a></li>`).join('')}</ul></nav>

    <section class="sec wrap">${hd('الأكثر مبيعاً', 'فساتين اختارتها عميلات ماقلا', pill('#/c/best', 'عرض الكل'), 'st')}<ul class="grid g4">${best.map((p, i) => card(p, i)).join('')}</ul></section>

    <section class="sec sale"><div class="wrap">${hd('عروض محدودة', 'خصم يصل إلى ' + cut(sale[0]) + '%. المخفّض لا يُستبدل ولا يُسترجع.', '<a class="btn w" href="#/c/sale">كل العروض</a>', 'st')}${reel(sale.map((p, i) => `<li class="dl1 rv" style="--d:${i * 70}ms"><a href="#/p/${p.id}"><img src="${im(p.id, 0)}" alt="${full(p)}" loading="lazy" width="1000" height="1250"><span class="bg off">خصم ${cut(p)}%</span><span class="ov"><b>${p.n}</b>${price(p)}</span></a></li>`).join(''), 'c3', 'العروض')}</div></section>

    <section class="sec vids" aria-labelledby="vh"><div class="hd rv"><div><h2 id="vh">شوفي الفستان بالحركة</h2><p>${VID.length} فستاناً مصوّرة فيديو</p></div></div>
      <ul class="vt" tabindex="0" aria-label="فيديوهات الفساتين">${VID.map(id => `<li><video src="img/vid/${id}.mp4" poster="img/vid/${id}.webp" width="576" height="1024" muted loop playsinline preload="none" aria-label="فيديو ${full(by[id])}"></video><video class="pv" src="img/vid/s/${id}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span class="pi">${ic('play')}</span><div class="vb"><button class="ib" data-vplay aria-label="تشغيل فيديو ${by[id].n}">${ic('play')}</button>${id === MUTE ? '' : `<button class="ib" data-vsnd aria-label="تشغيل الصوت">${ic('mute')}</button>`}</div>${mini(by[id])}</li>`).join('')}</ul>
      <div class="vp"><button class="ib" data-vgo="-1" aria-label="الفيديو السابق">${ic('go')}</button><span class="vc" aria-live="polite"></span><button class="ib" data-vgo="1" aria-label="الفيديو التالي">${ic('go')}</button></div></section>

    <section class="sec wrap">${hd('لكل مناسبة فستانها')}<div class="tb1 rv" role="group" aria-label="نوع الفستان">${Object.keys(DIM).map(c => `<button data-tab="${c}" aria-pressed="${c === tabC}">${CN[c].replace('فساتين ', '')}</button>`).join('')}</div><div class="tp" id="tp">${tabP(tabC)}</div></section>

    <section class="sec wrap">${hd('أحدث التشكيلة', 'فساتين وصلت حديثاً')}${reel(fresh.map((p, i) => card(p, i)).join(''), 'c4', 'أحدث التشكيلة')}<p class="mid">${pill('#/c/new', 'كل الجديد')}</p></section>

    <section class="sec wrap">${hd('اعرفي مقاسك', 'فساتين متوفرة من XS إلى XXL', pill('#/c/all', 'عرض الكل'), 'st')}<div class="bs"><div class="bn rv"><img src="img/2003031962-1.webp" alt="" loading="lazy" width="1000" height="1250"><span><b>الصدر والخصر والأرداف</b><small>ثلاثة قياسات بالسنتيمتر، ونقول لك مقاسك<button class="btn w" data-open="finder">احسبي مقاسك</button></small></span></div><ul class="grid">${['1193326347', '687013286', '1228004545', '217250787'].map((i, k) => card(by[i], k)).join('')}</ul></div></section>

    <section class="sec wrap">${hd('قالوا عن ماقلا', 'من صفحة آراء العملاء في المتجر', '', 'st')}${reel(SAY.map((s, i) => `<li class="say rv" style="--d:${i * 70}ms"><div><img src="img/rev/${s[2]}.webp" alt="" loading="lazy" width="200" height="200"><p><b>${s[1]}</b>مشترية موثّقة</p></div><blockquote>${s[0]}</blockquote></li>`).join(''), 'sy', 'آراء العميلات')}</section>

    <section class="sec wrap fbk"><div class="fbt">${hd('شوفيه من الأمام والخلف', 'حرّكي الخط على الصورة', '', 'st')}<div class="fbl">${FB.map(id => `<button class="fbb" data-fb="${id}" aria-pressed="${id === fb}"><img src="${im(id, 0, 's')}" alt="" loading="lazy" width="80" height="100"><span><b>${by[id].n}</b><small>${by[id].s}</small><strong>${R(by[id].p)}</strong></span></button>`).join('')}</div><a class="btn" id="fbg" href="#/p/${fb}">تفاصيل ${full(by[fb])}</a></div><div class="rv" id="cmp">${cmp(fb)}</div></section>

    <section class="sec wrap">${hd('تسوّقي باللون', 'اضغطي على لونك لتشوفي فساتينه')}<div class="hu"><ul>${Object.entries(TINT).map(([c, s], i) => `<li class="rv" style="--d:${i * 50}ms;--c:${HEX[c]}"><button data-col="${c}"><span><img src="img/${s}s.webp" alt="" loading="lazy" width="520" height="650"></span>${c}</button></li>`).join('')}</ul></div></section>

    <section class="sec wrap when"><div class="wb"><img src="img/1831896519-0.webp" alt="" loading="lazy" width="1000" height="1250"><div class="rv"><h2>متى مناسبتك؟</h2><p>اكتبي التاريخ، ونقول لك إن كان الفستان يصل قبلها.</p>
      <form id="when"><select name="dd" aria-label="اليوم" required><option value="">اليوم</option>${Array.from({ length: 31 }, (_, i) => `<option ${evd()?.getDate() === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select name="mm" aria-label="الشهر" required><option value="">الشهر</option>${MON.map((m, i) => `<option value="${i}" ${evd()?.getMonth() === i ? 'selected' : ''}>${m}</option>`).join('')}</select><button class="btn">تأكدي</button></form><output aria-live="polite">${verdict()}</output></div></div></section>

    <section class="sec wrap faq"><h2 class="rv">أسئلة تتكرر</h2><div>${FAQ.map(f => `<details class="rv"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></section>

    <section class="sec soc"><div class="fan" aria-hidden="true">${['852223900-2', '1094073018-1', '1883704942-0', '691409126-3', '221796130-1', '741653752-0', '2003031962-0', '1480092490-1', '142633104-1'].map((s, i) => `<img src="img/${s}.webp" alt="" style="--i:${i}" loading="lazy" width="1000" height="1250">`).join('')}</div><h2>تابعي جديد ماقلا</h2><p>${NET.map(x => `<a class="btn o" href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a>`).join('')}</p><a class="lk" href="${SITE}/redirect/pages/155201404" target="_blank" rel="noopener">من نحن</a></section>`;
  }
  const NET = [['إنستغرام', 'https://www.instagram.com/magla_sa'], ['تيك توك', 'https://tiktok.com/@magla_dresses'], ['سناب شات', 'https://snapchat.com/add/magla_dresses']];

  /* ---------- كل الفساتين ---------- */
  const PR = { a: ['أقل من 450', 0, 449], b: ['450 إلى 650', 450, 650], c: ['أكثر من 650', 651, 1e6] };
  function listFor(c) {
    let l = c === 'fav' ? P.filter(p => fav.includes(p.id)) : c === 'all' ? [...P] : inC(c);
    if (flt.size) l = l.filter(p => p.z.some(z => z[0] === flt.size && z[1]));
    if (flt.col) l = l.filter(p => p.col === flt.col);
    if (flt.price) l = l.filter(p => p.p >= PR[flt.price][1] && p.p <= PR[flt.price][2]);
    if (flt.sort === 'lo') l.sort((a, b) => a.p - b.p); if (flt.sort === 'hi') l.sort((a, b) => b.p - a.p);
    if (flt.sort === 'def') l.sort((a, b) => (avail(b).length > 2) - (avail(a).length > 2)); // المتوفر أولاً
    return l;
  }
  const crumb = (...l) => `<p class="crumb"><a href="#/">الرئيسية</a>${l.map(x => `<i></i>${x}`).join('')}</p>`;
  // نفس عناصر التصفية في عمود اللابتوب وفي نافذة الجوال
  const fbody = () => { const b = (k, v, h, c = '') => `<button class="${c}" data-f="${k}:${v}" aria-pressed="${flt[k] === v}">${h}</button>`; return `<details open><summary>المقاس</summary><div class="szs">${Object.keys(SZ).map(z => b('size', z, z, 'sz')).join('')}</div></details><details open><summary>اللون</summary><div class="cs">${COL.map(c => b('col', c, `<i style="background:${HEX[c]}"></i>${c}`, 'cl')).join('')}</div></details><details open><summary>السعر بالريال</summary><div class="ps">${Object.entries(PR).map(([k, v]) => b('price', k, v[0], 'chip')).join('')}</div></details>` };
  function cat(c) {
    const l = listFor(c), nf = ['size', 'col', 'price'].filter(k => flt[k]).length;
    return `<div class="wrap ph1">${crumb(c === 'all' ? 'التشكيلة' : `<a href="#/c/all">التشكيلة</a><i></i>${SUBN[c] ? `<a href="#/c/eve">${CN.eve}</a><i></i>` : ''}${CN[c]}`)}<h1>${c === 'all' ? 'التشكيلة' : CN[c]}</h1><p>${c === 'sale' ? 'المنتجات المخفّضة لا تُستبدل ولا تُسترجع.' : c === 'fav' ? 'الفساتين التي حفظتِها.' : 'مقاسات بالسنتيمتر، وموعد وصول واضح لكل فستان.'}</p>${SUB.eve.includes(c) || c === 'eve' ? `<nav class="sbn" aria-label="نوع فستان السهرة">${[['eve', 'الكل'], ['long', 'طويلة'], ['midi', 'ميدي']].map(x => `<a href="#/c/${x[0]}" ${x[0] === c ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</nav>` : ''}</div>
      <nav class="cc wrap" aria-label="الأقسام"><ul>${[['all', 'كل الفساتين', '687013286-1'], ...CATS].filter(x => x[0] !== c).map(x => `<li><a href="#/c/${x[0]}"><img src="img/${x[2]}s.webp" alt="" width="520" height="650"><span><b>${x[1]}</b><small>${x[0] === 'all' ? count(P.length) : cnt(x[0])}</small></span></a></li>`).join('')}</ul></nav>
      <div class="wrap cat"><div class="tools"><button class="btn o" data-open="filter">${ic('tune')}تصفية${nf ? `<b class="cnt">${nf}</b>` : ''}</button><span class="cn" aria-live="polite">${cnt(c, l.length)}</span><select class="fs" data-flt="sort" aria-label="الترتيب">${[['def', 'المتوفر أولاً'], ['lo', 'الأقل سعراً'], ['hi', 'الأعلى سعراً']].map(z => `<option value="${z[0]}" ${flt.sort === z[0] ? 'selected' : ''}>${z[1]}</option>`).join('')}</select></div>
      <aside class="sb1" aria-label="التصفية">${fbody()}</aside>
      <div>${nf ? `<div class="tags">${['size', 'col', 'price'].filter(k => flt[k]).map(k => { const t = k === 'price' ? PR[flt.price][0] + ' ريال' : flt[k]; return `<button class="tag" data-off="${k}" aria-label="إزالة ${t}">${t}${ic('x')}</button>` }).join('')}<button class="lk" data-clear>إلغاء التصفية</button></div>` : ''}
      ${l.length ? `<ul class="grid">${l.map((p, i) => card(p, i)).join('')}</ul>` : `<div class="none"><h2>${c === 'fav' && !nf ? 'ما حفظتِ فساتين بعد' : 'لا يوجد فستان بهذه المواصفات'}</h2><p>${c === 'fav' && !nf ? 'اضغطي على القلب فوق أي فستان ليظهر هنا.' : 'جرّبي لوناً أو مقاساً آخر.'}</p>${nf ? '<button class="btn" data-clear>إلغاء التصفية</button>' : '<a class="btn" href="#/c/all">كل الفساتين</a>'}</div>`}</div></div>${c === 'eid' && !nf ? `<section class="sec wrap">${hd('جلابيات تناسب العيد', '', pill('#/c/jal', 'عرض الكل'), 'st')}${reel(inC('jal').map((p, i) => card(p, i)).join(''), 'c4', 'جلابيات')}</section>` : ''}`;
  }

  /* ---------- صفحة الفستان ---------- */
  function pdp(p) {
    chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null;
    const sale = p.r > p.p, near = P.filter(x => x.id !== p.id && x.c[0] === p.c[0] && (x.col === p.col || x.c.some(c => c !== 'eve' && c !== 'new' && p.c.includes(c)))).concat(P.filter(x => x.id !== p.id && x.c[0] === (p.c[0] === 'eid' ? 'jal' : p.c[0]))).filter((x, i, l) => l.indexOf(x) === i).slice(0, 8), K = Array.from({ length: p.k }, (_, k) => k), vid = VID.includes(p.id);
    const shots = K.map(k => `<li><img src="${im(p.id, k)}" alt="${full(p)}، صورة ${k + 1} من ${p.k}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} width="1000" height="1250"></li>`);
    if (vid) shots.splice(['882965731', '2091716487', '1128641307'].includes(p.id) ? p.k : 1, 0, `<li class="vv"><video src="img/vid/${p.id}.mp4" poster="img/vid/${p.id}.webp" muted loop playsinline preload="none" data-auto aria-label="فيديو ${full(p)}"></video><button class="ib" data-vone aria-label="إيقاف الفيديو">${ic('pause')}</button></li>`);
    return `<div class="wrap">${crumb(`<a href="#/c/${p.c[0]}">${CN[p.c[0]]}</a>`, p.n)}</div><article class="pdp">
      <div class="gal"><ul tabindex="0" aria-label="صور ${full(p)}">${shots.join('')}</ul><span class="num" aria-hidden="true">1 من ${shots.length}</span></div>
      <div class="inf"><div class="t0"><h1>${full(p)}</h1>${heart(p)}</div><p class="ds">${p.s}</p>${price(p)}<p class="pay">أو 4 دفعات، كل دفعة ${n(p.p / 4)} ريال</p>
        <p class="clr">اللون: ${p.col}<i style="background:${tint(p)}"></i></p>
        <div id="szbox"><div class="szh"><h2>المقاس</h2><button class="lk" data-open="finder">${ic('tape')}اعرفي مقاسك</button></div>${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>
        ${sale ? '<p class="warn">هذا الفستان مخفّض، فلا يُستبدل ولا يُسترجع. تأكدي من المقاس قبل الطلب.</p>' : ''}
        <div class="buy"><div class="qt" role="group" aria-label="العدد"><button data-n="-1" aria-label="أقل">−</button><b id="qn" aria-live="polite">1</b><button data-n="1" aria-label="أكثر">+</button></div><button class="btn" data-add="${p.id}">أضيفي للسلة</button></div>
        <p class="arr">${ic('truck')}<span>لو طلبتِ اليوم يصلك بين <strong>${fd(early())}</strong> و<strong>${fd(late())}</strong>. ${p.p >= FREE ? 'الشحن مجاني.' : 'الشحن: جدة 40 ريال، مكة 50 ريال.'}${ev ? `<br>${verdict(sale)}` : ''}</span></p>
        <div class="acc">
          <details open><summary>عن الفستان</summary><p>${p.d}</p></details>
          <details><summary>القياسات والعناية</summary><dl>${p.len ? `<div><dt>الطول</dt><dd>${p.len} سم</dd></div>` : ''}${p.len ? '<div><dt>العارضة تلبس</dt><dd>مقاس S</dd></div>' : ''}<div><dt>العناية</dt><dd>بخار بحرارة منخفضة، ويُجفف بالتعليق</dd></div></dl></details>
          <details><summary>الشحن والاستبدال</summary><dl><div><dt>جدة</dt><dd>${p.p >= FREE ? 'مجاني' : R(40)}</dd></div><div><dt>مكة</dt><dd>${p.p >= FREE ? 'مجاني' : R(50)}</dd></div>${sale ? '<div><dt>الاستبدال</dt><dd>غير متاح للمخفّض</dd></div>' : '<div><dt>استبدال المقاس</dt><dd>خلال يومين من الاستلام</dd></div><div><dt>رسوم الاستبدال</dt><dd>35 مع المندوب، 60 لباقي المدن</dd></div>'}</dl></details>
        </div>
        <a class="btn o wide" href="${WA}" target="_blank" rel="noopener">محتارة؟ كلّمينا على الواتساب</a>
      </div></article>
      <div class="sb"><p><b class="pp">${R(dress(p))}</b><small>${full(p)}</small></p><button class="btn" data-add="${p.id}">أضيفي للسلة</button></div>
      ${p.id === '687013286' ? `<section class="sec look"><div class="lkp"><picture><source media="(min-width:768px)" srcset="img/v4/hero.webp"><img src="${im(p.id, 3)}" alt="عارضة بفستان دوما الأحمر" loading="lazy" width="1000" height="1250"></picture>
      ${[['قصة أوف شولدر', 'فتحة تكشف الكتفين بنعومة', '66%', '21%', '39%', '45%'], ['أكمام طويلة', 'أكمام كاملة من القماش المطرّز نفسه', '81%', '35%', '27%', '61%'], ['قصة محددة للقوام', 'تلتف على الخصر وتنزل بنعومة', '65%', '47%', '34%', '84%']].map((h, i) => `<button class="hs" data-hs="${i}" aria-expanded="false" style="--l:${h[2]};--t:${h[3]};--L:${h[4]};--T:${h[5]}" aria-label="${h[0]}"><span role="tooltip"><b>${h[0]}</b>${h[1]}</span></button>`).join('')}</div>
      <div class="tx rv"><h2>شوفي القصة عن قرب</h2><p>اضغطي على النقاط لتعرفي تفاصيل فستان دوما</p></div></section>` : ''}
      <section class="sec">${mq(['مقاسك بالسنتيمتر', 'موعد وصول واضح', '<em>علامة سعودية</em>'], 'big')}</section>
      ${near.length ? `<section class="sec wrap">${hd('قد يعجبك أيضاً', '', pill('#/c/' + p.c[0], 'عرض الكل'), 'st')}${reel(near.map((x, i) => card(x, i)).join(''), 'c4', 'فساتين مشابهة')}</section>` : ''}`;
  }

  /* ---------- النوافذ ---------- */
  const head = t => `<div class="dh"><h2>${t}</h2><button class="ib" data-close aria-label="إغلاق">${ic('x')}</button></div>`;
  const V = {
    menu: () => head('الأقسام') + `<div class="db"><nav class="mn"><a href="#/c/all"><img src="img/221796130-0s.webp" alt="" width="56" height="68"><span>كل الفساتين<small>${count(P.length)}</small></span></a>${CATS.map(c => { const l = (c, x = '') => `<a href="#/c/${c[0]}" ${x}><img src="img/${c[2]}s.webp" alt="" width="56" height="68"><span>${c[1]}<small>${cnt(c[0])}</small></span></a>`; return SUB[c[0]] ? `<div class="mg">${l(c)}<button class="ib" data-sub aria-expanded="true" aria-label="أقسام ${c[1]}">${ic('go')}</button><div>${SUB[c[0]].map(k => l([k, ...SUBN[k]])).join('')}</div></div>` : l(c) }).join('')}</nav><nav class="mx" aria-label="روابط"><a href="#/c/fav">المفضلة</a><a href="${SITE}/redirect/pages/1625268268" target="_blank" rel="noopener">الشحن والتوصيل</a><a href="${SITE}/redirect/pages/2076944751" target="_blank" rel="noopener">الاستبدال والاسترجاع</a><a href="${WA}" target="_blank" rel="noopener">تواصلي معنا على الواتساب</a></nav></div>`,
    search: () => head('بحث') + `<div class="db wrap" style="width:100%"><div class="sf">${ic('search')}<input type="search" id="q" placeholder="اسم الفستان أو لونه أو قماشه" aria-label="بحث" autocomplete="off"></div><div class="chips" style="margin:12px 0">${COL.map(c => `<button class="chip" data-q="${c}">${c}</button>`).join('')}</div><div id="hits" aria-live="polite"></div></div>`,
    pick: p => head('اختاري المقاس') + `<div class="db"><div class="pk"><img src="${im(p.id, 0, 's')}" alt=""><div><h3>${full(p)}</h3><p class="ds">${p.s}</p>${price(p)}</div></div><div id="szbox">${sizes(p, chosen)}<p class="szn" aria-live="polite">${szNote(p, chosen)}</p></div>${p.r > p.p ? '<p class="warn">مخفّض، فلا يُستبدل ولا يُسترجع.</p>' : ''}</div><div class="df"><button class="btn wide" data-add="${p.id}">أضيفي للسلة</button></div>`,
    filter: () => head('تصفية') + `<div class="db">${fbody()}</div><div class="df"><button class="btn wide" data-close>عرض ${count(listFor(route()[1]).length)}</button></div>`,
    look: c => { const l = P.filter(p => p.col === c); return head(`فساتين باللون ال${c}`) + `<div class="db lkb"><img src="img/${TINT[c]}.webp" alt="" width="1000" height="1250"><div>${l.slice(0, 4).map(mini).join('')}</div></div><div class="df"><a class="btn wide" href="#/c/all?col=${c}">عرض ${count(l.length)}</a></div>` },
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
  function badge() { const c = $('#cnt'); c.textContent = pcs(); $$('[data-open=cart]').forEach(x => x.setAttribute('aria-label', `السلة، ${bag.length ? count(pcs()) : 'فارغة'}`)); const d = $('#cnt2'); d.textContent = pcs(); d.hidden = !bag.length }

  /* ---------- التنقل ---------- */
  const route = () => { const m = location.hash.match(/^#\/([cp])\/(\w+)/); return m && (m[1] === 'p' ? by[m[2]] : CN[m[2]]) ? [m[1], m[2]] : ['h'] };
  const preset = () => { const s = new URLSearchParams(location.hash.split('?')[1] || ''), g = k => s.get(k) || null; flt = { size: SZ[g('size')] ? g('size') : null, col: COL.includes(g('col')) ? g('col') : null, price: PR[g('price')] ? g('price') : null, sort: 'def' } };
  /* ---------- الفيديوهات: الوسط يعمل كاملاً، والجوانب الظاهرة تتحرك بنسخة خفيفة صامتة ---------- */
  let vgo = () => { };
  function vids() {
    const t = $('.vt'); if (!t) return;
    const L = [...t.children]; let cur = -1, seen = false, stop = matchMedia('(prefers-reduced-motion:reduce)').matches, snd = false, wait;
    const sync = () => L.forEach((li, i) => {
      const v = $('video', li), on = i === cur && seen && !stop, a = $('[data-vplay]', li), b = $('[data-vsnd]', li); li.classList.toggle('on', i === cur); t.classList.toggle('still', stop); $('.vb', li).inert = i !== cur; $('.mini', li).inert = i !== cur; v.muted = !snd;
      on ? v.play().catch(() => { if (snd) { snd = false; v.muted = true; v.play().catch(() => { }) } }) : v.pause();
      a.innerHTML = ic(stop ? 'play' : 'pause'); a.setAttribute('aria-label', (stop ? 'تشغيل' : 'إيقاف') + ' فيديو ' + by[VID[i]].n); if (b) { b.innerHTML = ic(snd ? 'snd' : 'mute'); b.setAttribute('aria-label', snd ? 'كتم الصوت' : 'تشغيل الصوت') }
      side(li, i)
    });
    // نسخة الجوانب: تعمل لكل بطاقة ظاهرة، وتبقى فوق الوسط حتى يبدأ فيديوه الكامل من نفس اللحظة
    const side = (li, i) => {
      const v = $('video', li), q = $('.pv', li), m = t.getBoundingClientRect(), r = li.getBoundingClientRect(), vis = r.right > m.left - 40 && r.left < m.right + 40;
      const on = seen && !stop && vis && !(i === cur && li.classList.contains('full'));
      if (!on) return q.pause();
      if (q.paused) q.play().then(() => t.classList.remove('still')).catch(e => { if (e.name === 'NotAllowedError') t.classList.add('still') });
    };
    L.forEach((li, i) => {
      const v = $('video', li), q = $('.pv', li); v.muted = q.muted = true;
      q.addEventListener('playing', () => { if (i !== cur) li.classList.remove('full'); li.classList.add('mv') });
      v.addEventListener('playing', () => { if (i !== cur) return; if (li.classList.contains('mv') && !li.classList.contains('full') && Math.abs(v.currentTime - q.currentTime) > .3) v.currentTime = q.currentTime; li.classList.add('full'); q.pause() });
    });
    const set = i => { if (i === cur) return; const o = L[cur]; if (o) { const q = $('.pv', o); if (q.readyState) q.currentTime = $('video', o).currentTime % 6 } cur = i; $('.vc').textContent = `${i + 1} من ${L.length}`; sync() };
    // العرض دائري: ننقل البطاقات البعيدة من طرف لآخر حتى يبقى فيديو على الجهتين دائماً
    let hold = false;
    const ring = () => {
      const C = [...t.children], at = C.indexOf(L[cur]), n = C.length, need = Math.min(Math.floor((n - 1) / 2), Math.ceil(t.clientWidth / 2 / L[cur].offsetWidth) + 1);
      if (at >= need && n - 1 - at >= need) return;
      const x = L[cur].getBoundingClientRect().left, mid = n >> 1;
      t.style.scrollSnapType = 'none';
      if (at < mid) for (let k = at; k < mid; k++) t.prepend(t.lastElementChild); else for (let k = at; k > mid; k--) t.append(t.firstElementChild);
      t.scrollLeft += L[cur].getBoundingClientRect().left - x; t.style.scrollSnapType = ''; sync(); // نقل البطاقة يوقف فيديوها
    };
    const near = () => { const m = t.getBoundingClientRect(), c = m.left + m.width / 2; let b = 0, d = 1e9; L.forEach((li, i) => { const r = li.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - c); if (x < d) { d = x; b = i } }); return b };
    // بعد ضغطة زر نكمل إلى الفيديو المطلوب، وبعد السحب باليد نأخذ الأقرب للوسط
    let aim = false;
    const settle = () => { if (aim) { const r = L[cur].getBoundingClientRect(), m = t.getBoundingClientRect(); if (Math.abs(r.left + r.width / 2 - m.left - m.width / 2) > 3) return mid(L[cur], 'smooth'); aim = false } set(near()); if (!hold) ring(); L.forEach(side) };
    t.addEventListener('wheel', () => aim = false, { passive: true });
    let sT = 0; t.addEventListener('scroll', () => { if (performance.now() - sT > 120) { sT = performance.now(); L.forEach(side) } clearTimeout(wait); wait = setTimeout(settle, 110) }, { passive: true });
    t.addEventListener('touchstart', () => { hold = true; aim = false }, { passive: true }); ['touchend', 'touchcancel'].forEach(k => t.addEventListener(k, e => { hold = e.touches.length > 0; t.dispatchEvent(new Event('scroll')) }, { passive: true }));
    t.addEventListener('click', e => { const li = e.target.closest('.vt li'), i = L.indexOf(li); if (i >= 0 && i !== cur) return vgo(i); if (e.target.closest('[data-vsnd]')) snd = !snd; else if (e.target.closest('[data-vplay],video')) stop = !stop; else return; sync() });
    t.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); vgo(cur + d) } });
    const mid = (li, b) => t.scrollTo({ left: li.offsetLeft - (t.clientWidth - li.offsetWidth) / 2, behavior: b });
    vgo = i => { i = (i + L.length) % L.length; ring(); const C = [...t.children], far = Math.abs(C.indexOf(L[i]) - C.indexOf(L[cur])) > 2; mid(L[i], far || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'); aim = true; set(i) };
    vgo.step = d => vgo(cur + d); set(0); ring(); mid(L[0], 'instant');
    let tw = t.clientWidth; new ResizeObserver(() => { if (t.clientWidth === tw || !t.isConnected) return; tw = t.clientWidth; ring(); mid(L[cur], 'instant') }).observe(t);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; sync() }, { threshold: .35 }).observe(t);
  }
  /* ---------- البانر: يتبدّل كل 6 ثوانٍ، ويتوقف إذا لمسته الزائرة ---------- */
  let hero = () => { }, hT, hOn = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  function heroes() {
    clearInterval(hT); const h = $('.hero'); if (!h) return; const L = $$('.sl', h); let c = 0;
    const btn = () => { const b = $('[data-hstop]', h); b.innerHTML = ic(hOn ? 'pause' : 'play'); b.setAttribute('aria-label', hOn ? 'إيقاف التبديل' : 'تشغيل التبديل') };
    const go = d => { c = (c + d + L.length) % L.length; L.forEach((s, i) => { s.classList.toggle('on', i === c); s.inert = i !== c }); const p = by[SL[c][0]], a = $('.hp a', h); a.href = '#/p/' + p.id; a.textContent = full(p) };
    const run = () => { clearInterval(hT); if (hOn) hT = setInterval(() => { if (!document.hidden && scrollY < h.offsetHeight && !$('dialog[open]')) go(1) }, 6000) };
    hero = (d, s) => { hOn = s ? !hOn : false; if (d) go(d); btn(); run() }; btn(); run();
    let x = null, y; h.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY }, { passive: true });
    h.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x; if (x !== null && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)) hero(dx > 0 ? 1 : -1); x = null }, { passive: true });
  }
  const rev = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); rev.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' });
  function reels(r) {
    $$('.rl', r).forEach(b => { const l = $('.reel', b), [a, z] = $$('.ar', b), g = $('.pg i', b), f = () => { const x = Math.abs(l.scrollLeft), w = l.scrollWidth, c = l.clientWidth; a.disabled = x < 8; z.disabled = x > w - c - 8; b.classList.toggle('fit', w < c + 8); g.style.width = Math.min(100, c / w * 100) + '%'; g.style.insetInlineStart = x / w * 100 + '%' }; l.addEventListener('scroll', f, { passive: true }); f(); addEventListener('resize', f) });
  }
  function wire(still) {
    $$('.rv').forEach(e => rev && !still ? rev.observe(e) : e.classList.add('on'));
    vids(); heroes(); reels();
    const g = $('.gal ul'); if (g) g.addEventListener('scroll', () => { const i = Math.round(Math.abs(g.scrollLeft) / (g.children[1]?.offsetLeft - g.children[0].offsetLeft || 1)); $('.gal .num').textContent = `${Math.min(g.children.length, Math.abs(i) + 1)} من ${g.children.length}` }, { passive: true });
    const v = $('[data-auto]'); if (v && hOn0) new IntersectionObserver(e => { v.dataset.off || !e[0].isIntersecting ? v.pause() : v.play().catch(() => { }) }, { threshold: .4 }).observe(v); else if (v) { v.dataset.off = 1; $('[data-vone]').innerHTML = ic('play') }
    const b = $('.buy'), s = $('.sb'); if (b) new IntersectionObserver(e => s.classList.toggle('on', !e[0].isIntersecting && e[0].boundingClientRect.top < innerHeight / 2 || !e[0].isIntersecting && scrollY < 400), { threshold: 0 }).observe(b);
  }
  const hOn0 = hOn;
  function draw(keep) {
    const [k, a] = route(); if (!keep) $$('dialog[open]').forEach(d => d.close());
    $('#main').innerHTML = k === 'h' ? home() : k === 'c' ? cat(a) : pdp(by[a]);
    document.body.classList.toggle('is-p', k === 'p'); document.body.classList.toggle('is-h', k === 'h');
    document.title = (k === 'h' ? 'فساتين سهرة' : k === 'c' ? CN[a] : full(by[a])) + ' | ماقلا';
    $$('#tabb a').forEach(x => { const on = x.hash === '#/' ? k === 'h' : a === 'fav'; on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current') });
    $$('#nav a').forEach(x => decodeURI(x.hash) === decodeURI(location.hash) ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    if (!keep) scrollTo(0, 0); $('#top').classList.remove('up'); wire(keep);
  }
  addEventListener('hashchange', () => { if (!/^#(\/|$)/.test(location.hash) && location.hash) return; if (route()[0] !== 'c' || location.hash.includes('?')) preset(); draw() });
  let y0 = 0; addEventListener('scroll', () => { const y = scrollY; $('#top').classList.toggle('sc', y > 40); if (Math.abs(y - y0) < 8) return; $('#top').classList.toggle('up', y > y0 && y > 160 && innerWidth < 1000); y0 = y }, { passive: true });

  // يتوقف وميض التحميل عند ظهور الصورة
  ['load', 'error'].forEach(t => document.addEventListener(t, e => { const b = e.target.closest?.('.ph'); if (b) b.classList.add('ok') }, true));

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', e => {
    const t = e.target, q = s => t.closest(s); let b;
    if (t.matches('dialog')) return close(t);
    if (b = q('[data-close]')) { const d = b.closest('dialog'); close(d); return }
    if (q('dialog a[href^="#"]')) { const h = q('a').hash; if (h === location.hash) close(q('dialog')) }
    if ((b = q('a[href*="?"]')) && b.hash && b.hash === location.hash && !q('dialog')) { e.preventDefault(); preset(); return draw() }
    if (b = q('[data-open]')) return open(b.dataset.open);
    if (b = q('[data-fav]')) { const id = b.dataset.fav, on = !fav.includes(id); fav = on ? [...fav, id] : fav.filter(x => x !== id); store.set('fav', fav); $$(`[data-fav="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on)); return toast(on ? 'حفظناه في المفضلة' : 'أزلناه من المفضلة') }
    if (b = q('[data-pick]')) { const p = by[b.dataset.pick]; chosen = my && p.z.some(z => z[0] === my && z[1]) ? my : null; return open('pick', p) }
    if (b = q('[data-size]')) { chosen = b.dataset.size; const box = b.closest('#szbox'), p = by[((b.closest('dialog') || $('#main')).querySelector('[data-add]')).dataset.add]; box.classList.remove('err'); $$('.sz', box).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.szn', box).textContent = szNote(p, chosen); if (!b.closest('dialog')) $$('.pp').forEach(x => x.textContent = R(dress(p))); return }
    if (b = q('[data-add]')) {
      const root = b.closest('dialog') || $('#main'), qn = root.matches('dialog') ? 1 : +$('#qn').textContent, box = $('#szbox', root), z = $('.sz[aria-pressed=true]', box)?.dataset.size;
      if (!z) { box.classList.remove('err'); void box.offsetWidth; box.classList.add('err'); $('.szn', box).textContent = 'اختاري المقاس أولاً، ثم أضيفي الفستان.'; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); return $('.sz:not(:disabled)', box).focus({ preventScroll: true }) }
      const h = bag.find(l => l.id === b.dataset.add && l.z === z); h ? h.q = (h.q || 1) + qn : bag.push({ id: b.dataset.add, z, q: qn }); store.set('bag', bag); badge(); if (root.matches('dialog')) root.close(); return open('cart')
    }
    if (b = q('[data-rm]')) { bag.splice(+b.dataset.rm, 1); store.set('bag', bag); badge(); return open('cart') }
    if (b = q('[data-q1]')) { const [i, d] = b.dataset.q1.split(':').map(Number); bag[i].q = Math.max(1, (bag[i].q || 1) + d); store.set('bag', bag); badge(); const y = $('#cart .db').scrollTop; open('cart'); $('#cart .db').scrollTop = y; return ($(`[data-q1="${i}:${d}"]:not(:disabled)`) || $(`[data-q1="${i}:1"]`)).focus() }
    if (b = q('[data-reel]')) { const l = $('.reel', b.closest('.rl')), s = l.children[1].offsetLeft - l.children[0].offsetLeft; return l.scrollBy({ left: s * Math.max(1, Math.floor(l.clientWidth / Math.abs(s)) - 1) * b.dataset.reel, behavior: 'smooth' }) }
    if (b = q('[data-vgo]')) return vgo.step(+b.dataset.vgo);
    $$('.dd').forEach(x => { if (x !== q('.dd') || q('.dd a')) { x.classList.remove('op'); $('button', x).setAttribute('aria-expanded', false) } });
    if (b = q('[data-dd]')) return b.setAttribute('aria-expanded', b.parentElement.classList.toggle('op'));
    if (b = q('[data-sub]')) return b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true');
    if (b = q('[data-hero]')) return hero(+b.dataset.hero);
    if (q('[data-hstop]')) return hero(0, 1);
    if (b = q('[data-n]')) { const x = $('#qn'); x.textContent = Math.max(1, +x.textContent + +b.dataset.n); return }
    if (b = q('[data-col]')) return open('look', b.dataset.col);
    if (b = q('[data-tab]')) { tabC = b.dataset.tab; $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b)); const t = $('#tp'); t.innerHTML = tabP(tabC); t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); $$('.rv', t).forEach(x => x.classList.add('on')); return reels(t) }
    if (b = q('[data-fb]')) { fb = b.dataset.fb; $$('[data-fb]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#cmp').innerHTML = cmp(fb); const a = $('#fbg'); a.href = '#/p/' + fb; a.textContent = 'تفاصيل ' + full(by[fb]); return }
    $$('.hs[aria-expanded=true]').forEach(x => { if (x !== q('.hs')) x.setAttribute('aria-expanded', false) });
    if (b = q('[data-hs]')) return b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true');
    if (b = q('[data-vone]')) { const v = $('[data-auto]'), on = !v.paused; on ? v.pause() : v.play(); v.dataset.off = on ? 1 : ''; b.innerHTML = ic(on ? 'play' : 'pause'); return b.setAttribute('aria-label', on ? 'تشغيل الفيديو' : 'إيقاف الفيديو') }
    if (b = q('[data-f]')) { const s = b.dataset.f, [k, v] = s.split(':'), d = b.closest('dialog'); flt[k] = flt[k] === v ? null : v; if (location.hash.includes('?')) history.replaceState(null, '', location.hash.split('?')[0]); draw(true); if (d) { const y = $('.db', d).scrollTop; d.innerHTML = V.filter(); $('.db', d).scrollTop = y } return $(`${d ? '#filter' : '.sb1'} [data-f="${s}"]`)?.focus({ preventScroll: true }) }
    if (b = q('[data-u]')) { const o = [...$('#fit')].filter(x => x.name).map(x => x.value); const from = unit; unit = b.dataset.u; const d = $('#finder'); d.innerHTML = V.finder();[...$('#fit')].filter(x => x.name).forEach((x, i) => { const v = parseFloat(o[i]); if (v) x.value = from === unit ? v : +(unit === 'cm' ? v * 2.54 : v / 2.54).toFixed(1) }); return }
    if (b = q('[data-use]')) { my = b.dataset.use; store.set('size', my); close($('#finder')); const s = $(`.pdp .sz[data-size="${my}"]:not(:disabled)`); s ? s.click() : 0; return toast(s || route()[0] !== 'p' ? `حفظنا مقاسك ${my}` : `مقاسك ${my} غير متوفر في هذا الفستان`) }
    if (b = q('[data-off]')) { flt[b.dataset.off] = null; if (location.hash.includes('?')) history.replaceState(null, '', location.hash.split('?')[0]); return draw(true) }
    if (q('[data-clear]')) { history.replaceState(null, '', location.hash.split('?')[0]); flt = { size: null, col: null, price: null, sort: 'def' }; return draw(true) }
    if (b = q('[data-q]')) { $('#q').value = b.dataset.q; return hits(b.dataset.q) }
    if (q('[data-pay]')) toast('نسخة أولية: هنا تنتقل العميلة إلى صفحة الدفع في سلة.');
  });
  document.addEventListener('input', e => { if (e.target.closest('.cmp')) return e.target.parentElement.style.setProperty('--x', e.target.value + '%'); if (e.target.id === 'q') hits(e.target.value) });
  document.addEventListener('change', e => { const t = e.target, k = t.dataset.flt; if (k === 'cat') return void (location.hash = '#/c/' + t.value); if (k) { flt[k] = t.value || null; if (location.hash.includes('?')) history.replaceState(null, '', location.hash.split('?')[0]); draw(true); $(`[data-flt=${k}]`).focus({ preventScroll: true }) } if (t.dataset.ls) { bag[+t.dataset.ls].z = t.value; store.set('bag', bag); open('cart') } if (t.id === 'cty') { city = t.value; store.set('city', city); open('cart'); $('#cty').focus() } });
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

  $('#nav').innerHTML = MAIN.map(c => SUB[c] ? `<div class="dd"><a href="#/c/${c}">${CN[c]}</a><button data-dd aria-expanded="false" aria-label="أقسام ${CN[c]}">${ic('go')}</button><div class="ddm">${SUB[c].map(k => `<a href="#/c/${k}">${CN[k]}</a>`).join('')}</div></div>` : `<a href="#/c/${c}">${CN[c]}</a>`).join('');
  $('#bar').innerHTML = mq(['الشحن مجاني من 699 ريال', 'مقاسات من XS إلى XXXXL', 'قسّمي المبلغ على 4 دفعات', 'موعد الوصول واضح قبل الطلب'], '');
  const wide = matchMedia('(min-width:768px)');
  const links = (t, l) => `<details ${wide.matches ? 'open' : ''}><summary>${t}</summary><ul>${l.map(x => `<li><a href="${x[1]}" ${x[1][0] === '#' ? '' : 'target="_blank" rel="noopener"'}>${x[0]}</a></li>`).join('')}</ul></details>`, pg = i => `${SITE}/redirect/pages/${i}`;
  $('#foot').innerHTML = `<div class="wrap fg"><div class="fl"><img src="img/logo.webp" alt="ماقلا" width="420" height="276" loading="lazy"><p>علامة سعودية لفساتين السهرة والمناسبات.</p><a class="btn o" href="${WA}" target="_blank" rel="noopener">تواصلي على الواتساب</a></div>${links('التسوق', MAIN.map(c => [CN[c], '#/c/' + c]))}${links('المساعدة', [['دليل المقاسات', pg(1029124897)], ['الشحن والتوصيل', pg(1625268268)], ['الاستبدال والاسترجاع', pg(2076944751)]])}${links('ماقلا', [['من نحن', pg(155201404)], ['شهادة العلامة التجارية', pg(1149995128)], ['سياسة الخصوصية', pg(1543531373)], ['الشروط والأحكام', pg(910614385)]])}${links('تابعينا', NET)}</div>
    <div class="wrap legal"><span>جميع الحقوق محفوظة لعلامة ماقلا</span><span>السجل التجاري 7017601928، الرقم الضريبي 310658617200003</span></div>`;
  wide.addEventListener('change', () => $$('#foot details').forEach(d => d.open = wide.matches));
  preset(); badge(); draw();
})();
