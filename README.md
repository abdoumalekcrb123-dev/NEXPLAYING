# NEXPLAY — PS3 Content Hub

## محتويات المشروع
- `index.html` واجهة الموقع.
- `style.css` التصميم.
- `app.js` ربط Firebase Authentication وFirestore ورفع أغلفة الصور إلى Cloudinary.
- `firestore.rules` قواعد حماية مجموعة `content`.

## 1) إعداد Cloudinary المجاني لرفع الأغلفة
1. أنشئ حساباً مجانياً في Cloudinary من الموقع الرسمي: https://cloudinary.com/users/register/free . الخطة المجانية معلنة بـ 0$ ولا تتطلب بطاقة بنكية، لكنها محدودة بـ 25 رصيداً شهرياً.
2. افتح Dashboard وانسخ **Cloud name**.
3. افتح Settings ثم Upload، وأنشئ Upload Preset جديداً واجعل Signing Mode = **Unsigned**.
4. في إعدادات الـ preset، اسمح بصيغ الصور فقط مثل JPG وPNG وWEBP، واجعل مجلد الرفع `nexplay-covers` إن ظهر خيار المجلد.
5. انسخ اسم الـ preset.
6. افتح `app.js` وابحث عن السطرين التاليين واستبدل النصوص فقط بالقيم التي نسختها:
   - `CLOUDINARY_CLOUD_NAME = "PUT_YOUR_CLOUD_NAME_HERE"`
   - `CLOUDINARY_UPLOAD_PRESET = "PUT_YOUR_UNSIGNED_PRESET_HERE"`
7. لا تضع API Secret أو كلمة مرور Cloudinary في `app.js` أو GitHub.

**تنبيه أمان:** الرفع Unsigned يعني أن اسم الـ preset واسم Cloud ظاهرين في كود الموقع ويمكن لأي شخص تقنياً محاولة استعمالهما. لذلك اجعل الـ preset للصور فقط، وراقب استهلاك الحساب ومحتواه. لا تضع فيه أي مفاتيح سرية. الحد الأقصى الذي يطبقه الموقع على اختيار الصورة هو 10 MB.

## 2) إعداد Firebase
- Authentication: فعّل Email/Password وأنشئ حساب المالك.
- Firestore: أنشئ قاعدة البيانات.
- انسخ محتوى `firestore.rules` إلى تبويب Rules ثم اضغط Publish.
- النطاق `abdoumalekcrb123-dev.github.io` يجب أن يكون ضمن Authorized domains في Firebase Authentication.

## 3) النشر على GitHub Pages
1. فك ضغط الملف.
2. بعد إدخال بيانات Cloudinary العامة في `app.js`، ارفع الملفات الخمسة إلى جذر مستودع `NEXPLAYING` واستبدل النسخ القديمة.
3. تأكد أن اسم الملف هو `app.js` بالضبط.
4. من إعدادات المستودع افتح Pages واختر النشر من الفرع الرئيسي ومجلد الجذر.
5. انتظر اكتمال النشر ثم افتح رابط الموقع.

## طريقة الاستخدام
- سجّل الدخول بحساب المالك.
- اضغط إضافة محتوى جديد.
- اضغط اختيار صورة الغلاف لاختيار صورة من Galerie الهاتف.
- عند حفظ المحتوى تُرفع الصورة إلى Cloudinary ثم يُحفظ رابطها في Firestore؛ لذلك تظهر لجميع زوار الموقع.
- يمكن ترك الغلاف فارغاً إذا لم ترد إضافة صورة.

الزوار يمكنهم قراءة المحتوى دون تسجيل دخول. لا تشارك كلمة مرور حساب المالك.
