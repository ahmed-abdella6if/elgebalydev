import type { Kind } from './projects';
import type { T } from './site';
export interface Service { slug: string; name: T; title: T; desc: T; short: T; lead: T; includes: { t: T; d: T }[]; fit: T; time: T; faqs: { q: T; a: T }[]; /** Projects of this kind are shown on the page. */ kind?: Kind }
const t = (ar: string, en: string): T => ({ ar, en });
const i = (ta: string, da: string, te: string, de: string) => ({ t: t(ta, te), d: t(da, de) });
const f = (qa: string, aa: string, qe: string, ae: string) => ({ q: t(qa, qe), a: t(aa, ae) });

export const SERVICES: Service[] = [
  {
    slug: 'ecommerce-website', kind: 'store',
    name: t('متجر إلكتروني', 'Online store'),
    title: t('تصميم متجر إلكتروني في مصر | الجبالي ديف', 'E-commerce Website Design in Egypt | ElGebaly Dev'),
    desc: t('تصميم وبرمجة متجر إلكتروني لبراندك: طلب سهل من الموبايل، دفع عند الاستلام، شحن بالمحافظات ولوحة تحكم للطلبات والمخزون. اطلب عرض سعر.', 'Online stores built for your brand: easy mobile ordering, cash on delivery, shipping by governorate, and a dashboard for orders and stock. Request a quote.'),
    short: t('متجر E-commerce العميل يطلب منه من الموبايل بسهولة، وإنت تدير طلباته من لوحة تحكم واحدة.', 'An e-commerce store customers can order from easily on their phones, while you manage orders from one dashboard.'),
    lead: t('العميل بيشوف إعلانك، يدخل، ويقرر في ثواني. المتجر لازم يجاوب بسرعة: المنتج ده إيه، بكام، وهيوصلني إمتى وإزاي.', 'A customer sees your ad, opens the store and decides within seconds. The store has to answer fast: what is it, how much, and how will it reach me.'),
    includes: [
      i('صفحة منتج بتبيع', 'صور واضحة، وسعر، ومقاسات أو أوزان، وزرار الطلب قدام العميل.', 'A product page that sells', 'Clear photos, price, sizes or weights, and an order button always in reach.'),
      i('طلب من غير تسجيل', 'Checkout قصير بالبيانات المهمة بس.', 'Guest checkout', 'A short checkout that asks only for what matters.'),
      i('شحن ودفع مناسبين للسوق', 'الدفع عند الاستلام وتكلفة شحن لكل محافظة، وتأكيد على واتساب.', 'Local shipping and payment', 'Cash on delivery, shipping per governorate, and WhatsApp confirmation.'),
      i('لوحة تحكم', 'تضيف منتجات، وتتابع الطلبات والمخزون، وتعمل خصومات بنفسك.', 'A dashboard', 'Add products, follow orders and stock, and run discounts yourself.'),
      i('عربي وإنجليزي', 'لو جمهورك محتاج اللغتين، المتجر بيشتغل كامل بالاتنين.', 'Arabic and English', 'If your audience needs both, the whole store works in both.'),
    ],
    fit: t('مناسب ليك لو بتبيع من رسايل الصفحة وبقيت مش ملاحق على الردود، أو عندك متجر حاليًا والناس بتدخل ومبتكملش الطلب.', 'Right for you if you sell through page messages and can’t keep up with replies, or you have a store that people visit without finishing their order.'),
    time: t('المدة بتتحدد حسب عدد المنتجات والمميزات المطلوبة، وبتعرفها مع عرض السعر.', 'The timeline depends on the number of products and features, and comes with your quote.'),
    faqs: [
      f('أقدر أضيف المنتجات بنفسي؟', 'أيوه. لوحة التحكم معمولة لصاحب البيزنس، وبنشرحلك تستخدمها إزاي عند التسليم.', 'Can I add products myself?', 'Yes. The dashboard is made for business owners, and we show you how to use it at handover.'),
      f('ينفع الدفع أونلاين؟', 'ينفع يتربط ببوابة دفع لو عندك حساب مفعل عندها. وممكن تبدأ بالدفع عند الاستلام وتضيفها بعدين.', 'Can customers pay online?', 'The store can connect to a payment gateway once you have an active account with one. You can also start with cash on delivery and add it later.'),
    ],
  },
  {
    slug: 'business-website', kind: 'business',
    name: t('ويب سايت شركة', 'Business website'),
    title: t('تصميم موقع شركة احترافي في الإسكندرية ومصر | الجبالي ديف', 'Business Website Design in Alexandria, Egypt | ElGebaly Dev'),
    desc: t('تصميم موقع لشركتك يوضح خبرتك وخدماتك ويخلي العميل يطلب عرض سعر. عربي وإنجليزي، سريع على الموبايل ومتجهز لجوجل.', 'A business website that explains your experience and services and gets visitors to request a quote. Arabic and English, fast on mobile and prepared for Google.'),
    short: t('موقع يعرّف العميل بشركتك وخدماتك، ويوصله ليك بمكالمة أو رسالة.', 'A site that introduces your company and services, and brings clients to you by call or message.'),
    lead: t('العميل بيبحث عن شركتك قبل ما يكلمك. اللي هيلاقيه هو أول انطباع عنك، وغالبًا بيقرر عليه يكمل ولا لأ.', 'Clients look your company up before they contact you. What they find is their first impression, and often decides whether they go further.'),
    includes: [
      i('صفحة لكل خدمة', 'كل خدمة ليها شرحها، فالعميل يلاقي اللي يخصه وجوجل يفهم إنت بتقدم إيه.', 'A page per service', 'Each service gets its own explanation, so clients find what they need and Google understands what you offer.'),
      i('إثبات خبرتك', 'أعمالك، والعلامات اللي بتتعامل معاها، وضماناتك، في مكانها الصح.', 'Proof of experience', 'Your work, the brands you deal with and your guarantees, placed where they count.'),
      i('طلب عرض سعر أو حجز', 'فورم قصير أو واتساب، حسب طريقة شغلك.', 'Quotes or bookings', 'A short form or WhatsApp, depending on how you work.'),
      i('عربي وإنجليزي', 'نسختين كاملتين، كل واحدة ليها عنوانها على جوجل.', 'Arabic and English', 'Two full versions, each with its own address on Google.'),
      i('محتوى تقدر تعدله', 'لوحة تحكم للمشاريع والخدمات لو محتاج تحدثهم باستمرار.', 'Content you can edit', 'A dashboard for projects and services if you update them often.'),
    ],
    fit: t('مناسب للشركات والمكاتب والمصانع ومقدمي الخدمات اللي عميلهم بيسأل ويقارن قبل ما يتعاقد.', 'Right for companies, studios, factories and service providers whose clients ask and compare before signing.'),
    time: t('غالبًا من أسبوعين لأربعة، حسب عدد الصفحات وجاهزية المحتوى.', 'Usually two to four weeks, depending on the number of pages and how ready the content is.'),
    faqs: [
      f('مين بيكتب المحتوى؟', 'بنرتب معاك المحتوى ونصيغه من المعلومات اللي بتدينا إياها، وبتراجعه قبل النشر.', 'Who writes the content?', 'We organise and write it from the information you give us, and you review it before launch.'),
      f('الموقع هيظهر على جوجل؟', 'بنجهزه عشان جوجل يقدر يقراه ويفهمه. الترتيب نفسه بيعتمد على المنافسة والمحتوى والوقت، ومحدش يقدر يضمنه.', 'Will it appear on Google?', 'We prepare it so Google can read and understand it. The ranking itself depends on competition, content and time, and no one can guarantee it.'),
    ],
  },
  {
    slug: 'landing-page', kind: 'landing',
    name: t('Landing page', 'Landing page'),
    title: t('تصميم Landing Page للإعلانات في مصر | الجبالي ديف', 'Landing Page Design for Ads in Egypt | ElGebaly Dev'),
    desc: t('تصميم صفحة هبوط Landing Page لإعلانك: رسالة واحدة، زرار واحد، وفورم أو واتساب في أول شاشة. سريعة على الموبايل.', 'Landing pages for your ads: one message, one action, and a form or WhatsApp on the first screen. Fast on mobile.'),
    short: t('صفحة واحدة لإعلان واحد، هدفها إن الزائر يطلب أو يسيب بياناته.', 'One page for one ad, built to get an order or a lead.'),
    lead: t('لو الإعلان بيقول عرض معين والصفحة بتفتح على حاجة تانية، العميل بيمشي. الـ Landing page بتكمل كلام الإعلان من نفس النقطة.', 'If your ad promises one offer and the page opens on something else, people leave. A landing page picks up exactly where the ad stopped.'),
    includes: [
      i('نفس رسالة الإعلان', 'العنوان والصورة والعرض مطابقين للي العميل ضغط عليه.', 'Same message as the ad', 'Headline, image and offer match what the visitor clicked.'),
      i('هدف واحد', 'طلب أو حجز أو رسالة. من غير قوايم وروابط تشتت.', 'One goal', 'An order, a booking or a message, with no menus or links to distract.'),
      i('فورم قصير', 'الأسئلة اللي فريقك محتاجها فعلًا قبل المكالمة.', 'A short form', 'Only the questions your team really needs before calling.'),
      i('جاهزة للقياس', 'مكان لـ Meta Pixel وGoogle Analytics عشان تعرف الإعلان بيجيب إيه.', 'Ready to measure', 'Room for Meta Pixel and Google Analytics, so you know what the ad brings.'),
    ],
    fit: t('مناسبة لو بتصرف على إعلانات لمنتج أو عرض أو خدمة واحدة، وعايز تعرف الصرف ده بيرجع بإيه.', 'Right for you if you run ads for one product, offer or service and want to know what that spend brings back.'),
    time: t('غالبًا من أسبوع لأسبوعين.', 'Usually one to two weeks.'),
    faqs: [
      f('إيه الفرق بينها وبين الويب سايت؟', 'الويب سايت بيعرّف بالبيزنس كله. الـ Landing page بتركز على عرض واحد وخطوة واحدة.', 'How is it different from a website?', 'A website introduces the whole business. A landing page focuses on one offer and one step.'),
      f('ينفع تتضاف على موقعي الحالي؟', 'في أغلب الحالات أيوه، على نفس الدومين. بنراجع موقعك الأول ونقولك.', 'Can it be added to my current site?', 'In most cases yes, on the same domain. We check your site first and tell you.'),
    ],
  },
  {
    slug: 'website-redesign',
    name: t('تجديد وصيانة', 'Redesign and care'),
    title: t('إعادة تصميم وتطوير المواقع وصيانتها | الجبالي ديف', 'Website Redesign and Maintenance | ElGebaly Dev'),
    desc: t('موقعك بطيء أو قديم أو صعب على الموبايل؟ بنعيد تصميمه وننقل محتواه ونحافظ على روابطه على جوجل، وبنتابعه بعد الإطلاق.', 'Is your site slow, dated or hard to use on mobile? We redesign it, move the content, protect its Google links, and look after it once live.'),
    short: t('موقعك الحالي بطيء أو قديم؟ بنصلح اللي بيخسرك عملاء ونسيب اللي شغال.', 'Is your current site slow or dated? We fix what costs you customers and keep what works.'),
    lead: t('مش كل موقع محتاج يتعمل من الصفر. بنراجع موقعك الأول، ونقولك إيه يتصلح وإيه يتغير وإيه يفضل زي ما هو.', 'Not every site needs a rebuild. We review yours first, then tell you what to fix, what to change and what to leave alone.'),
    includes: [
      i('مراجعة قبل الشغل', 'السرعة، والموبايل، وخطوات الطلب، والظهور على جوجل.', 'A review first', 'Speed, mobile, order steps and Google visibility.'),
      i('نقل المحتوى', 'النصوص والصور والمنتجات بتتنقل من غير ما تبدأ من الأول.', 'Content migration', 'Copy, images and products move over, so you don’t start again.'),
      i('الحفاظ على الروابط', 'الروابط القديمة بتتحول للجديدة عشان متخسرش ظهورك الحالي.', 'Links protected', 'Old links redirect to the new ones, so you keep your current visibility.'),
      i('متابعة بعد الإطلاق', 'تعديلات ومحتوى جديد وحل المشاكل باتفاق شهري أو حسب الطلب.', 'Care after launch', 'Edits, new content and fixes, monthly or on request.'),
    ],
    fit: t('مناسب لو عندك ويب سايت بس بتتكسف تبعته للعميل، أو الناس بتشتكي إنه بطيء أو صعب.', 'Right for you if you have a website but hesitate to send it to clients, or people say it is slow or hard to use.'),
    time: t('بتتحدد بعد مراجعة موقعك الحالي.', 'Set after we review your current site.'),
    faqs: [
      f('هتشتغلوا على موقع عامله حد تاني؟', 'أيوه، بعد ما نراجع الكود ونتأكد إن التعديل عليه أوفر ليك من إعادة بنائه.', 'Do you work on sites built by someone else?', 'Yes, once we have checked the code and confirmed that editing it makes more sense for you than rebuilding.'),
      f('الموقع هيقف وقت التجديد؟', 'النسخة الجديدة بتتجهز لوحدها، والقديمة بتفضل شغالة لحد يوم التبديل.', 'Will my site go offline?', 'The new version is prepared separately, and the old one stays live until the switch.'),
    ],
  },
];
export const STEPS: { t: T; d: T }[] = [
  i('نفهم البيزنس', 'بنسألك بتبيع إيه ولمين، والعميل بيقف فين دلوقتي.', 'Understand the business', 'We ask what you sell, to whom, and where customers get stuck today.'),
  i('عرض سعر واضح', 'مكتوب فيه المطلوب والمدة والسعر، قبل ما نبدأ أي حاجة.', 'A clear quote', 'Scope, timeline and price in writing, before anything starts.'),
  i('التصميم', 'بتشوف الشكل وتقول رأيك قبل ما يتبرمج.', 'Design', 'You see the design and give your opinion before it is built.'),
  i('البرمجة والاختبار', 'بنجرب كل خطوة على الموبايل زي ما العميل هيعملها.', 'Build and test', 'We try every step on a phone, the way your customer will.'),
  i('الإطلاق والمتابعة', 'بننشر الموقع ونربطه بجوجل، وبنشرحلك تديره إزاي.', 'Launch and follow-up', 'We publish the site, connect it to Google and show you how to run it.'),
];
export const FAQS = [
  f('الويب سايت بيتكلف كام؟', 'حسب نوعه وعدد صفحاته ومميزاته. ابعتلنا فكرة عن اللي محتاجه، وهنبعتلك عرض سعر مكتوب باللي هيتعمل بالظبط.', 'How much does a website cost?', 'It depends on the type, number of pages and features. Tell us what you need and we will send a written quote with exactly what is included.'),
  f('بياخد وقت قد إيه؟', 'الـ Landing page غالبًا من أسبوع لأسبوعين، وموقع الشركة من أسبوعين لأربعة. المتاجر حسب عدد المنتجات والمميزات.', 'How long does it take?', 'A landing page usually takes one to two weeks, and a business website two to four. Stores depend on products and features.'),
  f('محتاجين مني إيه عشان نبدأ؟', 'اللوجو، وصور المنتجات أو الشغل، ومعلومات البيزنس. ولو فيه مواقع عاجباك ابعتها. لو حاجة ناقصة هنقولك تجهزها إزاي.', 'What do you need from me to start?', 'Your logo, photos of products or work, and business details. Send any websites you like. If something is missing, we will tell you how to prepare it.'),
  f('هقدر أعدل على الموقع بنفسي؟', 'أيوه، لو اتفقنا على لوحة تحكم. منها بتغير المنتجات والأسعار والمحتوى من غير مبرمج.', 'Can I edit the site myself?', 'Yes, if we agree on a dashboard. You change products, prices and content without a developer.'),
  f('بتشتغلوا مع عملاء بره إسكندرية؟', 'أيوه. عندنا مشاريع لعملاء في الكويت وشركات بتخدم السوق الأمريكي، وكل المتابعة بتتم أونلاين.', 'Do you work with clients outside Alexandria?', 'Yes. Our projects include a store in Kuwait and a company serving the U.S. market, all handled online.'),
  f('وبعد التسليم؟', 'فيه فترة بعد الإطلاق بنصلح فيها أي مشكلة من غير تكلفة، وبعدها ممكن نتفق على متابعة مستمرة.', 'What happens after handover?', 'There is a period after launch where we fix any issue at no cost, and after that we can agree on ongoing care.'),
];
