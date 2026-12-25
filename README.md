# مُنظّم (Munazzam) — PWA

تطبيق موبايل عربي (RTL) لتنظيم **الجدول اليومي**، **جدول الامتحانات**، و**جلسات المذاكرة (Pomodoro)** مع ربط مباشر بـ **Google Calendar** و **Instinct**.

## التثبيت على الموبايل (Android / iPhone)
ارفع المجلد على أي استضافة HTTPS مجانية (مثل Netlify Drop أو Vercel أو GitHub Pages)، وبعدين افتح الرابط على موبايلك:
- **Android (Chrome):** اضغط `⋮` ← **إضافة إلى الشاشة الرئيسية / Install App**
- **iPhone (Safari):** اضغط زرار المشاركة ← **Add to Home Screen**

## الربط مع Google Calendar و Instinct
### الطريقة الأولى (فورية بدون أي إعدادات)
1. من تاب **الربط** اضغط **تصدير .ics**
2. افتح Google Calendar ← الإعدادات ← استيراد وتصدير ← ارفع ملف `munazzam-schedule.ics`
3. اربط نفس حساب Google جوه تطبيق **Instinct** عشان يشوف كل مواعيدك وامتحاناتك تلقائياً.

### الطريقة التانية (مزامنة حيّة بالاتجاهين OAuth 2.0)
1. افتح Google Cloud Console وأنشئ مشروع جديد وفعّل **Google Calendar API**
2. أنشئ **OAuth 2.0 Client ID (Web application)** وأضف رابط موقعك في *Authorized JavaScript origins*
3. افتح تاب **الربط** في مُنظّم، الصق الـ Client ID، وسجّل دخول بـ Google واضغط **مزامنة الآن**.
