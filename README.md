# NEXPLAY

موقع مكتبة PS3 يعمل على استضافة ثابتة مثل GitHub Pages، ويستخدم Firebase Authentication وCloud Firestore فقط لحفظ المحتوى المشترك. لا يستخدم Firebase Storage؛ صور الأغلفة وروابط الملفات يجب أن تكون روابط HTTPS خارجية.

## ملفات الموقع
- `index.html`: الواجهة.
- `style.css`: التصميم.
- `app.js`: ربط Firebase وعرض المحتوى ولوحة المالك.
- `firestore.rules`: قواعد أمان Firestore.

## خطوات التشغيل
1. ارفع محتويات هذا المجلد إلى جذر مستودع GitHub Pages (وليس ملف ZIP نفسه).
2. في Firebase Console افتح Authentication > Sign-in method وتأكد من تفعيل Email/Password.
3. في Authentication > Users تأكد من وجود مستخدم المالك بالبريد `abdarrhmanemalek@gmail.com`.
4. افتح Firestore Database > Rules، استبدل القواعد بمحتوى `firestore.rules` ثم اضغط Publish.
5. في Authentication > Settings > Authorized domains أضف نطاق GitHub Pages الخاص بك (اسم المضيف فقط، دون https أو مسار).
6. افتح الموقع، ثم الإعدادات، وسجّل الدخول ببريد المالك وكلمة مروره.

## ملاحظات
- لا تضع كلمة المرور داخل ملفات الموقع أو GitHub.
- `apiKey` الموجود في إعدادات تطبيق Firebase للويب ليس مفتاح Admin سرياً؛ لا تشارك مفاتيح Service Account أو مفاتيح Admin.
- صلاحية الكتابة محصورة في البريد المحدد داخل قواعد Firestore. صلاحية القراءة عامة حتى يتمكن الزوار من مشاهدة المحتوى.
- لا يوجد رفع صور إلى Firebase Storage في هذه النسخة؛ أدخل رابط صورة HTTPS مباشر.
- يجب استخدام رابط HTTPS للموقع عند تسجيل الدخول.
