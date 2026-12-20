# فال حافظ — نسخه 1.1.0

## منبع متن
۴۹۵ غزل حافظ از فایل‌های `data/hafez/ghazal/{number}.json` در
[آرشیو آزاد sajad2025/ganjoor](https://github.com/sajad2025/ganjoor)
(بازنشر دادهٔ گنجور، snapshot main: `c186d39fcddeab3597c240f2d851f66e127624e1`)
دریافت و در یک فایل `public/assets/data/hafez.json` ذخیره شدند.
تنها شماره غزل و متن مصراع‌ها با ترتیب `vOrder` و جفت‌سازی `coupletIndex` حفظ شده‌اند.
هیچ تعبیر معاصر، شرح هوش مصنوعی، فایل صوتی، نظر کاربران یا اطلاعات کاربری وارد نشده است.
تمام ۴۹۵ شماره و ساختار ابیات بررسی شد؛ مجموعه دارای ۵ تا ۲۵ بیت در هر غزل است.
متن هر غزل در لینک اختصاصی `https://ganjoor.net/hafez/ghazal/sh{number}` قابل مراجعه است.

مجوز داده آرشیو: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)،
[متن مجوز و منبع](https://github.com/sajad2025/ganjoor/blob/main/LICENSE-DATA).
Attribution: Persian poetry text courtesy of گنجور — ganjoor.net
(Hamid Reza Mohammadi and contributors), republished under CC-BY-4.0
via sajad2025/ganjoor. Modified 2026-12-20: extracted paired verse text
and numerical identifier only. Text source is credited on page and story;
full attribution and license in the JSON metadata and this documentation.

## تجربه و معماری
- بین کارت‌های پرامپت و موسیقی. دکمه فال پس از نیت، یک غزل را از مجموعه محلی
  انتخاب می‌کند. اولین درخواست فایل داده هنگام زدن دکمه است؛ API خارجی یا backend لازم نیست.
- انتخاب با Web Crypto و rejection sampling (Math.random fallback در صورت نبود Web Crypto)
  و کیسه انتخاب محلی؛ هر غزل در هر دور یک بار انتخاب می‌شود، پایان یک دور و آغاز دور بعد
  نیز بلافاصله غزل یکسان ندارند.
- برگه اختصاصی کهنه با زمینه یلدایی؛ ۵ بیت آغازین در کارت و PNG استوری برای خوانایی.
  متن کامل همان غزل (همه ابیات) با جزئیات بازشدنی و لینک گنجور در دسترس است.
  فال انتخابی ادبی و فرهنگی است؛ تعبیر پیش‌گویانه ساختگی نمایش داده نمی‌شود.
- خروجی-native Canvas PNG با ابعاد 1080×1920 و نسبت 9:16، با همان کاغذ،
  همان پنج بیت و فونت دبیر جادو، عنوان، شماره غزل، دونالوز و منبع.
  دکمه دانلود بعد از ساخت Blob فعال می‌شود، URL فایل در مرورگر تولید می‌شود.
  گزینه نمایش تصویر و نگه‌داشتن روی تصویر برای ذخیره در مرورگرهای داخل Instagram
  و iOS که ممکن است دانلود Blob را محدود کنند.
- هنگام دریافت داده/رندر تصویر پیام وضعیت و جلوگیری از کلیک تکراری؛ خطای خروجی
  باعث از بین رفتن فال نمی‌شود و کاربر می‌تواند همان تصویر را مجدد تولید کند.
- رویدادهای اختیاری `yalda_fal_draw`، `yalda_fal_download`،
  `yalda_fal_story_preview` در dataLayer، فقط شماره غزل؛ هیچ اطلاعات شخصی ثبت نمی‌شود.
- فونت `wm_Dabir Jadoo.ttf` ارسالی مالک با FontTools به WOFF تبدیل شد،
  حق نشر MaryamSoft.com در فونت حفظ شده. مالک کمپین در گفتگو صریحاً اجازه انتشار وب‌فونت
  در ریپوی عمومی را تأیید کرد. TTF اصلی در ریپو منتشر نمی‌شود. پوشش حروف تمامی
  ۵ بیت آغازین ۴۹۵ غزل با cmap فونت بررسی شد.

## QA و استقرار
`node scripts/test_fal.js`: اعتبار ۴۹۵ غزل، عدم تکرار در یک دور، عدم تکرار
در مرز دورها، تشکیل پنج بیت، و ترکیب خروجی 1080×1920 برای هر غزل با Canvas mock.
`python scripts/validate_yalda.py --release --require-abar`: ترتیب بخش‌ها، نسخه،
۸ SVG کپی، متن CTA، صحت JSON، فونت و منابع.
استقرار یک‌مرحله‌ای فایل‌های `fal.js`، `version.json`،
`assets/data/hafez.json`، تصویر و WOFF را روی سرور قرار می‌دهد و داده‌ها و منابع را
از HTTPS به صورت byte comparison بررسی می‌کند. آزمون Canvas با mock معادل آزمون
رندر واقعی گوشی نیست؛ پس از استقرار، تصویر خروجی و ذخیره در Chrome Android و Safari/Instagram
بررسی شود.
