# NEXPLAY — PS3 Content Hub

## محتويات المشروع
- `index.html` واجهة الموقع.
- `style.css` التصميم.
- `app.js` ربط Firebase Authentication وFirestore.
- `firestore.rules` قواعد حماية مجموعة `content`.

## النشر على GitHub Pages
1. فك ضغط الملف.
2. ارفع الملفات الخمسة إلى جذر مستودع `NEXPLAYING`.
3. تأكد أن اسم الملف هو `app.js` بالضبط، وليس `NEXPLAY-app-new.js`.
4. من إعدادات المستودع افتح Pages واختر النشر من الفرع الرئيسي ومجلد الجذر.
5. انتظر اكتمال النشر ثم افتح رابط الموقع.

## إعداد Firebase
- Authentication: فعّل Email/Password وأنشئ حساب المالك.
- Firestore: أنشئ قاعدة البيانات.
- انسخ محتوى `firestore.rules` إلى تبويب Rules ثم اضغط Publish.
- النطاق `abdoumalekcrb123-dev.github.io` يجب أن يكون ضمن Authorized domains في Firebase Authentication.

## ملاحظات
- الزوار يمكنهم قراءة المحتوى دون تسجيل دخول.
- حساب المالك المحدد داخل `app.js` والقواعد فقط هو المسموح له بالإضافة والحذف.
- روابط الصور والمحتوى خارجية؛ المشروع لا يرفع ملفات إلى Firebase Storage.
- لا تشارك كلمة مرور حساب المالك.
