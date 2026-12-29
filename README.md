# ElGebaly Dev

ويب سايت الجبالي ديف، عربي وإنجليزي. معمول بـ Astro وبيطلع صفحات HTML جاهزة.

- `npm run dev`: تشغيل محلي على http://localhost:4321
- `npm run build`: النسخة النهائية في `dist`

## تعدل فين

| الحاجة | الملف |
|---|---|
| المشاريع وبيانات التواصل | من لوحة التحكم `/admin/`. لحد ما تتوصل، الموقع بيقرا من `src/data/seed.json` و`src/assets/work` |
| الخدمات والأسئلة وخطوات الشغل | `src/data/services.ts` |
| المقالات | ملف `.md` جديد في `src/content/blog` |
| الألوان والشكل | أول `src/styles/global.css` |

## لوحة التحكم

قاعدة البيانات جاهزة على Supabase: ملف `supabase/schema.sql` اتشغّل، وتسجيل المستخدمين الجداد مقفول. فاضل:

1. من Authentication > Users ضيف مستخدم بإيميلك وكلمة سر قوية، وفعّل Auto Confirm.
2. افتح SQL Editor وشغّل السطر ده بإيميلك:

   ```sql
   insert into public.admins select id from auth.users where email = 'EMAIL';
   ```

3. في إعدادات Vercel حط `PUBLIC_SUPABASE_URL` و`PUBLIC_SUPABASE_KEY` (الـ publishable key بس). محليًا القيمتين في ملف `.env`، وده مش بيترفع على GitHub.
4. افتح `/admin/`، ادخل، ودوس "انقل المشاريع الحالية".
5. بعد النشر على Vercel: Settings > Git > Deploy Hooks، اعمل Hook، وحط الرابط في "إعداد النشر" في اللوحة.

بعد كده: عدّل واحفظ، ولما تخلص دوس "انشر التعديلات". لو النشر فشل، النسخة القديمة بتفضل شغالة.

## قبل الإطلاق

1. حط الدومين في `SITE_URL` في إعدادات الاستضافة. اللينكات الأساسية والـ sitemap وrobots.txt بيتبنوا عليه.
2. ضيف الدومين في Google Search Console وابعت `sitemap-index.xml`. لو طلب كود تحقق، حطه في `GOOGLE_SITE_VERIFICATION`.
3. اعمل Google Business Profile بنفس الاسم والعنوان والتليفون المكتوبين في الموقع بالحرف.
