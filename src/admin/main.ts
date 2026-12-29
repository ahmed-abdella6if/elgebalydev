import { createClient } from '@supabase/supabase-js';
import seed from '../data/seed.json';

type T = { ar: string; en: string };
type View = 'd' | 'm' | 'i';
interface Row {
  id: string; slug: string; name: string; url: string; kind: string; tint: string;
  sector: T; line: T; intro: T; points: { t: T; d: T }[]; inner_caption: T | null;
  img_d: string; img_m: string; img_i: string | null; featured: boolean; published: boolean; position: number;
}

const URL_ = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_KEY as string | undefined;
const KINDS: Record<string, string> = { store: 'متجر إلكتروني', business: 'ويب سايت شركة', landing: 'Landing page', platform: 'منصة' };
const SIZE: Record<View, [number, number]> = { d: [1440, 900], m: [780, 1688], i: [1440, 900] };

const $ = <E extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<E>(s)!;
const $$ = <E extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<E>(s)];
const app = $('#app'), bar = $('#bar'), tabs = $('#tabs'), logout = $('#logout');
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let toastTimer = 0;
const toast = (text: string, bad = false) => {
  const el = $('#toast'); el.textContent = text; el.className = bad ? 'show bad' : 'show';
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => (el.className = ''), bad ? 8000 : 3500);
};
const explain = (e: { code?: string; message?: string }) => {
  if (e.code === '23505') return 'اسم اللينك ده مستخدم في مشروع تاني. غيّره وجرب تاني.';
  if (e.code === '42501' || e.code === 'PGRST301' || e.code === 'PGRST303') return 'الجلسة انتهت أو الحساب ملوش صلاحية. اخرج وادخل تاني.';
  if (/fetch|network/i.test(e.message ?? '')) return 'مفيش اتصال بالسيرفر. اتأكد من النت وجرب تاني، اللي كتبته لسه موجود.';
  return `الحفظ مكملش: ${e.message}`;
};

if (!URL_ || !KEY) {
  app.innerHTML = `<section class="panel"><h1>اللوحة لسه متوصلتش بقاعدة البيانات</h1><p>اعمل مشروع على Supabase، وشغّل ملف <bdi>supabase/schema.sql</bdi>، وحط القيمتين <bdi>PUBLIC_SUPABASE_URL</bdi> و<bdi>PUBLIC_SUPABASE_KEY</bdi>. الخطوات في ملف README.</p></section>`;
} else start(URL_, KEY);

function start(url: string, key: string) {
  const db = createClient(url, key);
  const must = async <R>(q: PromiseLike<{ data: R; error: any }>) => { const { data, error } = await q; if (error) throw error; return data; };
  const imgUrl = (path: string) => db.storage.from('work').getPublicUrl(path).data.publicUrl;
  let dirty = false;
  let poll = 0;

  const guard = () => !dirty || confirm('فيه تعديلات متحفظتش. تخرج من غير ما تحفظ؟');
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
  let lastHash = location.hash;
  addEventListener('hashchange', () => {
    if (location.hash === lastHash) return;
    if (!guard()) { history.replaceState(null, '', lastHash || '#/'); return; }
    dirty = false; lastHash = location.hash; void route();
  });
  logout.onclick = async () => { if (!guard()) return; dirty = false; await db.auth.signOut(); location.hash = '#/'; void route(); };

  const go = (hash: string) => { dirty = false; if (location.hash === hash || (!location.hash && hash === '#/')) void route(); else location.hash = hash; };

  async function route() {
    clearTimeout(poll); lastHash = location.hash;
    try {
      const { data: { session } } = await db.auth.getSession();
      const admin = session && (await must(db.from('admins').select('user_id'))).length > 0;
      tabs.hidden = !admin; logout.hidden = !session; bar.hidden = !admin;
      if (!session) return login();
      if (!admin) { app.innerHTML = '<section class="panel"><h1>الحساب ده مش أدمن</h1><p>ضيفه في جدول admins من Supabase، وبعدين حدّث الصفحة.</p></section>'; return; }
      const h = location.hash || '#/';
      $$<HTMLAnchorElement>('a', tabs).forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === (h.startsWith('#/p') && h !== '#/publish' ? '#/' : h)));
      void status();
      if (h === '#/contact') await contact();
      else if (h === '#/publish') await publishSettings();
      else if (h === '#/p/new') editor(null);
      else if (h.startsWith('#/p/')) {
        const [row] = await must(db.from('projects').select('*').eq('id', h.slice(4)));
        if (row) editor(row as Row); else go('#/');
      } else await list();
      scrollTo(0, 0);
    } catch (e: any) {
      app.innerHTML = `<section class="panel"><h1>الصفحة متحملتش</h1><p>${esc(explain(e))}</p><div><button class="btn">جرب تاني</button></div></section>`;
      $('button', app).onclick = () => void route();
    }
  }

  function login() {
    app.innerHTML = `<form class="panel login"><h1>دخول لوحة التحكم</h1>
      <label class="f">الإيميل<input type="email" name="email" autocomplete="username" required dir="ltr"></label>
      <label class="f">كلمة السر<input type="password" name="password" autocomplete="current-password" required dir="ltr"></label>
      <p class="f"><span class="err" role="alert"></span></p><button class="btn">دخول</button></form>`;
    const form = $<HTMLFormElement>('form', app);
    form.onsubmit = async (e) => {
      e.preventDefault(); const b = $<HTMLButtonElement>('button', form); b.disabled = true;
      const f = new FormData(form);
      const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('password')) });
      b.disabled = false;
      if (error) $('.err', form).textContent = error.status === 400 ? 'الإيميل أو كلمة السر مش مظبوطين.' : explain(error); else void route();
    };
  }

  /* ---------- Publish state ---------- */
  const live = async () => { try { return (await (await fetch('/content-version.json', { cache: 'no-store' })).json()).version as string | null; } catch { return null; } };
  const same = (a: string | null, b: string) => !!a && Math.abs(+new Date(a) - +new Date(b)) < 1;

  async function status(waitingSince = 0) {
    clearTimeout(poll);
    const [version, rows] = await Promise.all([live(), must(db.from('settings').select('changed_at').eq('id', 1))]);
    const done = same(version, rows[0].changed_at);
    if (waitingSince) {
      if (done) { toast('الموقع اتحدّث، والتعديلات ظهرت للناس.'); return status(); }
      if (Date.now() - waitingSince > 10 * 60e3) { bar.className = 'pending'; bar.innerHTML = '<p>النشر اتأخر عن المعتاد. افتح Vercel وشوف آخر Deployment. النسخة القديمة لسه شغالة.</p><button class="btn">انشر تاني</button>'; $('button', bar).onclick = publish; return; }
      bar.className = 'pending'; bar.innerHTML = '<p>بننشر التعديلات. بياخد كام دقيقة، وتقدر تكمل شغلك.</p>';
      poll = window.setTimeout(() => void status(waitingSince).catch(() => {}), 8000); return;
    }
    bar.className = done ? '' : 'pending';
    bar.innerHTML = done ? '<p>الموقع عليه آخر تعديلاتك.</p>' : '<p>فيه تعديلات محفوظة لسه ما ظهرتش على الموقع.</p><button class="btn">انشر التعديلات</button>';
    if (!done) $('button', bar).onclick = publish;
  }

  async function publish() {
    if (dirty) return toast('احفظ التعديلات اللي فاتحها الأول، وبعدين انشر.', true);
    try {
      const [s] = await must(db.from('private_settings').select('deploy_hook').eq('id', 1));
      if (!s?.deploy_hook) { toast('حط رابط النشر الأول.', true); return go('#/publish'); }
      // Vercel's hook sends no CORS headers, so the result is read from the live site instead.
      await fetch(s.deploy_hook, { method: 'POST', mode: 'no-cors' });
      void status(Date.now()).catch(() => {});
    } catch (e: any) { toast(explain(e), true); }
  }

  /* ---------- Projects ---------- */
  async function list() {
    const rows = (await must(db.from('projects').select('*').order('position'))) as Row[];
    if (!rows.length) {
      app.innerHTML = `<section class="panel"><h1>لسه مفيش مشاريع هنا</h1><p>المشاريع الـ ${seed.projects.length} اللي على الموقع محفوظة جوه الكود. انقلها هنا مرة واحدة عشان تقدر تعدلها.</p><div class="btns"><button class="btn">انقل المشاريع الحالية</button></div><p class="wait" role="status"></p></section>`;
      $('button', app).onclick = importSeed; return;
    }
    app.innerHTML = `<div class="titlebar"><h1>المشاريع (${rows.length})</h1><a class="btn" href="#/p/new">ضيف مشروع</a></div>
      <p class="hint" style="margin-block-end:16px">الترتيب هنا هو نفس الترتيب على الموقع. أول 3 مشاريع عليهم علامة "مميز" بيظهروا بالتفصيل في الصفحة الرئيسية.</p>
      <ul class="list">${rows.map((r, i) => `<li data-id="${esc(r.id)}">
        <div class="order"><button class="quiet" data-move="-1" aria-label="طلّع ${esc(r.name)} لفوق" ${i ? '' : 'disabled'}>↑</button><button class="quiet" data-move="1" aria-label="نزّل ${esc(r.name)} لتحت" ${i < rows.length - 1 ? '' : 'disabled'}>↓</button></div>
        <img src="${esc(imgUrl(r.img_d))}" alt="" loading="lazy" class="${r.published ? '' : 'off'}">
        <div><strong><bdi>${esc(r.name)}</bdi></strong><br><span class="hint">${esc(KINDS[r.kind])}${r.published ? '' : ' · مخفي'}</span></div>
        <div class="acts"><label class="check"><input type="checkbox" data-flag="published" ${r.published ? 'checked' : ''}>ظاهر</label><label class="check"><input type="checkbox" data-flag="featured" ${r.featured ? 'checked' : ''}>مميز</label><a class="btn ghost" href="#/p/${esc(r.id)}">عدّل</a></div></li>`).join('')}</ul>`;
    let busy = false;
    const run = async (job: () => Promise<unknown>) => { if (busy) return; busy = true; try { await job(); } catch (e: any) { toast(explain(e), true); } busy = false; await list(); void status().catch(() => {}); };
    $$('.list li', app).forEach((li, i) => {
      $$<HTMLInputElement>('[data-flag]', li).forEach((c) => (c.onchange = () => run(() => must(db.from('projects').update({ [c.dataset.flag!]: c.checked }).eq('id', li.dataset.id!)))));
      $$('[data-move]', li).forEach((b) => (b.onclick = () => run(async () => {
        const ids = rows.map((r) => r.id), to = i + Number(b.dataset.move);
        [ids[i], ids[to]] = [ids[to], ids[i]];
        await must(db.rpc('reorder_projects', { ids }));
      })));
    });
  }

  const upload = async (id: string, view: View, blob: Blob) => {
    const path = `${id}/${view}-${Date.now()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
    await must(db.storage.from('work').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' }));
    return path;
  };

  async function importSeed() {
    const button = $<HTMLButtonElement>('button', app), note = $('[role=status]', app); button.disabled = true;
    const files = JSON.parse($('#seed-images').textContent!) as Record<string, string>;
    const rows: Row[] = [];
    try {
      for (const [n, p] of seed.projects.entries()) {
        note.textContent = `بننقل ${n + 1} من ${seed.projects.length}: ${p.name}`;
        const id = crypto.randomUUID();
        const [d, m, i] = await Promise.all((['d', 'm', 'i'] as View[]).map(async (v) => {
          const src = files[`${p.img}-${v}`];
          if (!src) return null;
          const res = await fetch(src);
          if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`صورة ${p.name} متحملتش.`);
          return upload(id, v, new Blob([await res.arrayBuffer()], { type: 'image/webp' }));
        }));
        const { img, inner, ...rest } = p as typeof p & { inner?: T };
        rows.push({ ...rest, id, inner_caption: inner ?? null, img_d: d!, img_m: m!, img_i: i, published: true, position: n + 1 });
      }
      // One insert, so a failure leaves nothing half-imported.
      await must(db.from('projects').insert(rows));
      toast('المشاريع اتنقلت كلها.'); await route();
    } catch (e: any) { note.textContent = ''; button.disabled = false; toast(explain(e), true); }
  }

  async function shrink(file: File, view: View) {
    const [w, h] = SIZE[view];
    let bmp: ImageBitmap;
    try { bmp = await createImageBitmap(file); } catch { throw new Error('الملف ده مش صورة مقروءة. استخدم PNG أو JPG أو WebP.'); }
    if (bmp.width < w / 2) throw new Error(`الصورة صغيرة وهتبان مهزوزة. محتاجة عرض ${w / 2} بكسل على الأقل، ودي ${bmp.width}.`);
    const k = Math.max(w / bmp.width, h / bmp.height);
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high';
    x.drawImage(bmp, (w - bmp.width * k) / 2, 0, bmp.width * k, bmp.height * k); // keep the top of long screenshots
    const blob = (type: string) => new Promise<Blob | null>((r) => c.toBlob(r, type, 0.88));
    const webp = await blob('image/webp');
    return webp?.type === 'image/webp' ? webp : (await blob('image/jpeg'))!; // Safari cannot write WebP
  }

  function editor(row: Row | null) {
    const id = row?.id ?? crypto.randomUUID();
    const t2 = (name: string, label: string, v: T | null | undefined, area = false, hint = '') => (['ar', 'en'] as const).map((l) => `<label class="f">${label} ${l === 'ar' ? 'بالعربي' : 'بالإنجليزي'}${hint && l === 'ar' ? `<span class="hint">${hint}</span>` : ''}${area ? `<textarea name="${name}.${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${esc(v?.[l])}</textarea>` : `<input name="${name}.${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" value="${esc(v?.[l])}">`}</label>`).join('');
    const pic = (v: View, label: string, hint: string, path?: string | null) => `<div class="pic" data-view="${v}"><label class="f">${label}<span class="hint">${hint}</span><span class="frame ${path ? 'has' : ''}">${path ? `<img src="${esc(imgUrl(path))}" alt="">` : 'لسه مفيش صورة'}</span><input type="file" name="img_${v}" accept="image/png,image/jpeg,image/webp"></label>${v === 'i' ? `<button type="button" class="quiet danger" data-clear ${path ? '' : 'hidden'}>شيل الصورة</button>` : ''}</div>`;
    app.innerHTML = `<form novalidate>
      <div class="titlebar"><h1>${row ? `تعديل <bdi>${esc(row.name)}</bdi>` : 'مشروع جديد'}</h1><a class="btn ghost" href="#/">رجوع للمشاريع</a></div>
      <section class="panel"><h2>الأساسيات</h2><div class="two">
        <label class="f">اسم المشروع<input name="name" maxlength="80" value="${esc(row?.name)}"></label>
        <label class="f">لينك الويب سايت<input name="url" type="url" dir="ltr" placeholder="https://" value="${esc(row?.url)}"></label>
        <label class="f">النوع<select name="kind">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${row?.kind === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="f">اسم اللينك على موقعك<span class="hint">${row ? 'ثابت بعد الإضافة، عشان اللينك على جوجل ميتكسرش.' : 'حروف إنجليزي صغيرة وأرقام وشرطة، زي lovely-girl.'}</span><input name="slug" dir="ltr" maxlength="60" value="${esc(row?.slug)}" ${row ? 'readonly' : ''}></label>
        <label class="f">لون الخلفية ورا الصور<span class="hint">لون فاتح قريب من ألوان البراند.</span><input type="color" name="tint" value="${esc(row?.tint ?? '#dce5f2')}"></label>
        <div><label class="check"><input type="checkbox" name="published" ${row?.published ?? true ? 'checked' : ''}>ظاهر على الموقع</label><br><label class="check"><input type="checkbox" name="featured" ${row?.featured ? 'checked' : ''}>مميز في الصفحة الرئيسية</label></div>
      </div></section>
      <section class="panel"><div><h2>الصور</h2><p class="hint">خد Screenshot للويب سايت وارفعها زي ما هي. المقاس بيتظبط لوحده، والقص بيبدأ من أول الصفحة.</p></div><div class="pics">
        ${pic('d', 'الكمبيوتر', 'الصفحة الرئيسية بالعرض', row?.img_d)}${pic('m', 'الموبايل', 'الصفحة الرئيسية بالطول', row?.img_m)}${pic('i', 'صفحة داخلية (اختياري)', 'زي صفحة المنتجات', row?.img_i)}</div>
        <div class="two">${t2('inner_caption', 'وصف الصفحة الداخلية', row?.inner_caption)}</div></section>
      <section class="panel"><div><h2>الكلام</h2><p class="hint">العربي مطلوب. لو سبت أي خانة إنجليزي فاضية، المشروع هيظهر في النسخة العربي بس.</p></div><div class="two">
        ${t2('sector', 'المجال', row?.sector, false, 'زي: سكين كير')}${t2('line', 'سطر واحد عن المشروع', row?.line, true)}${t2('intro', 'نبذة', row?.intro, true, 'المشروع لمين، وعميله محتاج إيه.')}</div></section>
      <section class="panel"><div><h2>اتعمل إيه، وليه</h2><p class="hint">من 3 لـ 4 نقط مناسبين. أول 3 بس بيظهروا في الصفحة الرئيسية.</p></div><div id="points" class="panel" style="border:0;padding:0"></div><div><button type="button" class="btn ghost" id="add">ضيف نقطة</button></div></section>
      <div class="save"><button class="btn" type="submit">احفظ</button><span class="hint" role="status"></span>${row ? '<button type="button" class="quiet danger" id="del" style="margin-inline-start:auto">امسح المشروع</button>' : ''}</div></form>`;
    const form = $<HTMLFormElement>('form', app), points = $('#points', app);
    const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
    let seq = 0;
    const addPoint = (p?: { t: T; d: T }) => {
      const n = seq++, el = document.createElement('div'); el.className = 'point'; el.dataset.n = String(n);
      el.innerHTML = `<div class="titlebar"><strong>نقطة</strong><button type="button" class="quiet danger">شيل النقطة</button></div><div class="two">${t2(`p${n}.t`, 'العنوان', p?.t)}${t2(`p${n}.d`, 'الشرح', p?.d, true)}</div>`;
      $('button', el).onclick = () => { el.remove(); dirty = true; };
      points.append(el); return el;
    };
    (row?.points ?? [undefined, undefined, undefined]).forEach((p) => addPoint(p));
    $('#add', app).onclick = () => { dirty = true; $('input', addPoint()).focus(); };
    form.oninput = () => (dirty = true);

    let slugTouched = !!row;
    field('slug').addEventListener('input', () => (slugTouched = true));
    field('name').addEventListener('input', () => { if (!slugTouched) field('slug').value = field('name').value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); });

    const blobs: Partial<Record<View, Blob>> = {}; let clearInner = false;
    $$('.pic', app).forEach((box) => {
      const v = box.dataset.view as View, input = $<HTMLInputElement>('input', box), frame = $('.frame', box), clear = box.querySelector<HTMLButtonElement>('[data-clear]');
      input.onchange = async () => {
        const file = input.files?.[0]; if (!file) return;
        mark(input, '');
        try {
          blobs[v] = await shrink(file, v); dirty = true;
          const img = new Image(); img.alt = ''; img.src = URL.createObjectURL(blobs[v]!); frame.replaceChildren(img); frame.classList.add('has');
          if (clear) { clear.hidden = false; clearInner = false; }
        } catch (e: any) { input.value = ''; mark(input, e.message); }
      };
      if (clear) clear.onclick = () => { delete blobs[v]; clearInner = true; dirty = true; input.value = ''; frame.textContent = 'لسه مفيش صورة'; frame.classList.remove('has'); clear.hidden = true; };
    });

    function mark(el: HTMLElement, text: string) {
      const box = el.closest('.f')!; box.querySelector('.err')?.remove();
      el.toggleAttribute('aria-invalid', false); if (!text) return;
      el.setAttribute('aria-invalid', 'true'); box.insertAdjacentHTML('beforeend', `<span class="err">${esc(text)}</span>`);
    }

    let saving = false;
    form.onsubmit = async (e) => {
      e.preventDefault(); if (saving) return;
      $$('[aria-invalid]', form).forEach((x) => mark(x, '')); $$('.err', form).forEach((x) => x.remove());
      const val = (n: string) => field(n).value.trim(), two = (n: string): T => ({ ar: val(`${n}.ar`), en: val(`${n}.en`) });
      const need = (n: string, text = 'الخانة دي مطلوبة.') => { if (!val(n)) mark(field(n), text); };
      ['name', 'sector.ar', 'line.ar', 'intro.ar'].forEach((n) => need(n));
      let link = val('url'); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
      if (!URL.canParse(link) || !new URL(link).hostname.includes('.')) mark(field('url'), 'اكتب لينك كامل، زي https://example.com');
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(val('slug'))) mark(field('slug'), 'حروف إنجليزي صغيرة وأرقام وشرطة بس.');
      if (!row?.img_d && !blobs.d) mark(field('img_d'), 'صورة الكمبيوتر مطلوبة.');
      if (!row?.img_m && !blobs.m) mark(field('img_m'), 'صورة الموبايل مطلوبة.');
      const pts = $$('.point', points).map((el) => ({ n: el.dataset.n!, t: two(`p${el.dataset.n}.t`), d: two(`p${el.dataset.n}.d`) })).filter((p) => p.t.ar || p.d.ar || p.t.en || p.d.en);
      pts.forEach((p) => { need(`p${p.n}.t.ar`); need(`p${p.n}.d.ar`); });
      const bad = form.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (bad) { bad.focus(); return toast('فيه خانات محتاجة تتظبط.', true); }

      saving = true; const btn = $<HTMLButtonElement>('[type=submit]', form), note = $('.save [role=status]', form); btn.disabled = true; note.textContent = 'بنحفظ…';
      const uploaded: string[] = [];
      try {
        const paths: Partial<Record<View, string>> = {};
        for (const v of Object.keys(blobs) as View[]) uploaded.push((paths[v] = await upload(id, v, blobs[v]!)));
        const cap = two('inner_caption');
        const data = {
          slug: val('slug'), name: val('name'), url: link, kind: val('kind'), tint: val('tint'),
          sector: two('sector'), line: two('line'), intro: two('intro'), points: pts.map(({ t, d }) => ({ t, d })), inner_caption: cap.ar || cap.en ? cap : null,
          img_d: paths.d ?? row!.img_d, img_m: paths.m ?? row!.img_m, img_i: paths.i ?? (clearInner ? null : row?.img_i ?? null),
          featured: field('featured').checked, published: field('published').checked,
        };
        if (row) await must(db.from('projects').update(data).eq('id', id));
        else {
          const last = await must(db.from('projects').select('position').order('position', { ascending: false }).limit(1));
          await must(db.from('projects').insert({ ...data, id, position: (last[0]?.position ?? 0) + 1 }));
        }
        const old = row ? [paths.d && row.img_d, paths.m && row.img_m, (paths.i || clearInner) && row.img_i].filter(Boolean) as string[] : [];
        if (old.length) await db.storage.from('work').remove(old);
        toast('اتحفظ. دوس "انشر التعديلات" عشان يظهر على الموقع.'); go('#/');
      } catch (err: any) {
        if (uploaded.length) await db.storage.from('work').remove(uploaded).catch(() => {});
        saving = false; btn.disabled = false; note.textContent = '';
        if (err.code === '23505') { mark(field('slug'), explain(err)); field('slug').focus(); } else toast(explain(err), true);
      }
    };
    const del = app.querySelector<HTMLButtonElement>('#del');
    if (del && row) del.onclick = async () => {
      if (!confirm(`تمسح "${row.name}" نهائي؟ مش هتقدر ترجعه. لو عايز تخفيه بس، شيل علامة "ظاهر على الموقع".`)) return;
      try {
        await must(db.from('projects').delete().eq('id', id));
        await db.storage.from('work').remove([row.img_d, row.img_m, row.img_i].filter(Boolean) as string[]);
        toast('المشروع اتمسح.'); go('#/');
      } catch (e: any) { toast(explain(e), true); }
    };
  }

  /* ---------- Contact ---------- */
  const intl = (v: string) => { let d = v.replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[^\d+]/g, '').replace(/^\+|^00/, ''); if (/^01\d{9}$/.test(d)) d = '2' + d; return /^[1-9]\d{8,14}$/.test(d) ? d : ''; };
  async function contact() {
    const [s] = await must(db.from('settings').select('contact').eq('id', 1));
    const c = { ...seed.contact, ...(s.contact as Partial<typeof seed.contact> | null) };
    const f = (n: string, label: string, v: string, ltr = true, type = 'text') => `<label class="f">${label}<input name="${n}" type="${type}" dir="${ltr ? 'ltr' : 'rtl'}" value="${esc(v)}" required></label>`;
    app.innerHTML = `<form><div class="titlebar"><h1>بيانات التواصل</h1></div><section class="panel"><div class="two">
      ${f('phone', 'رقم التليفون', c.phoneLabel, true, 'tel')}${f('whatsapp', 'رقم الواتساب', '+' + c.whatsapp, true, 'tel')}${f('email', 'الإيميل', c.email, true, 'email')}<span></span>
      ${f('instagram', 'لينك إنستجرام', c.instagram, true, 'url')}${f('facebook', 'لينك فيسبوك', c.facebook, true, 'url')}
      ${f('tiktok', 'لينك تيك توك', c.tiktok, true, 'url')}<span></span>
      ${f('street.ar', 'الشارع بالعربي', c.street.ar, false)}${f('street.en', 'الشارع بالإنجليزي', c.street.en)}
      ${f('area.ar', 'المنطقة والمدينة بالعربي', c.area.ar, false)}${f('area.en', 'المنطقة والمدينة بالإنجليزي', c.area.en)}
      ${f('geo', 'إحداثيات المكان على الخريطة', c.geo)}</div>
      <p class="hint">عشان تجيب الإحداثيات: دوس كليك يمين على المكان في Google Maps، وبعدين دوس على الأرقام وهتتنسخ.</p>
      <p class="hint">لو عندك Google Business Profile، خلي العنوان والرقم هناك زي هنا بالظبط.</p></section>
      <div class="save"><button class="btn">احفظ</button></div></form>`;
    const form = $<HTMLFormElement>('form', app); form.oninput = () => (dirty = true);
    form.onsubmit = async (e) => {
      e.preventDefault(); const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value.trim();
      const phone = intl(v('phone')), whatsapp = intl(v('whatsapp'));
      if (!phone || !whatsapp) return toast('راجع رقم التليفون والواتساب. اكتبهم زي 01090843174 أو بكود الدولة.', true);
      if (![v('instagram'), v('facebook'), v('tiktok')].every((x) => /^https?:\/\//.test(x))) return toast('لينكات السوشيال لازم تبدأ بـ https://', true);
      const geo = v('geo').split(',').map((x) => x.trim());
      if (geo.length !== 2 || !geo.every((x) => /^-?\d+(\.\d+)?$/.test(x)) || Math.abs(+geo[0]) > 90 || Math.abs(+geo[1]) > 180) return toast('راجع الإحداثيات. اكتبها زي 31.2157, 29.9404', true);
      const label = /^201\d{9}$/.test(phone) ? phone.slice(1).replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3') : '+' + phone;
      try {
        await must(db.from('settings').update({ contact: { phone: '+' + phone, phoneLabel: label, whatsapp, email: v('email'), instagram: v('instagram'), facebook: v('facebook'), tiktok: v('tiktok'), street: { ar: v('street.ar'), en: v('street.en') }, area: { ar: v('area.ar'), en: v('area.en') }, geo: geo.join(',') } }).eq('id', 1));
        dirty = false; toast('اتحفظ. دوس "انشر التعديلات" عشان يظهر على الموقع.'); await route();
      } catch (err: any) { toast(explain(err), true); }
    };
  }

  async function publishSettings() {
    const [s] = await must(db.from('private_settings').select('deploy_hook').eq('id', 1));
    app.innerHTML = `<form><div class="titlebar"><h1>إعداد النشر</h1></div><section class="panel"><p>بيتعمل مرة واحدة. من Vercel افتح المشروع، وبعدين Settings ثم Git ثم Deploy Hooks، واعمل Hook وانسخ الرابط هنا.</p>
      <label class="f">رابط النشر (Deploy Hook)<input name="hook" type="password" autocomplete="off" dir="ltr" placeholder="https://api.vercel.com/v1/integrations/deploy/..." value="${esc(s?.deploy_hook)}"></label>
      <p class="hint">الرابط ده سر: أي حد معاه يقدر يشغّل النشر. محدش بيشوفه غير الأدمن.</p></section><div class="save"><button class="btn">احفظ</button></div></form>`;
    const form = $<HTMLFormElement>('form', app); form.oninput = () => (dirty = true);
    form.onsubmit = async (e) => {
      e.preventDefault(); const hook = $<HTMLInputElement>('input', form).value.trim();
      if (hook && !hook.startsWith('https://api.vercel.com/v1/integrations/deploy/')) return toast('الرابط لازم يبدأ بـ https://api.vercel.com/v1/integrations/deploy/', true);
      try { await must(db.from('private_settings').update({ deploy_hook: hook || null }).eq('id', 1)); dirty = false; toast('رابط النشر اتحفظ.'); } catch (err: any) { toast(explain(err), true); }
    };
  }

  void route();
}
