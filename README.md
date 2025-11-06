# المستشار الرياضي - Math Assistant AI

> مساعدك الذكي لحل جميع مسائل الرياضيات بالذكاء الاصطناعي

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![PWA](https://img.shields.io/badge/PWA-enabled-purple.svg)

## 📋 نظرة عامة

المستشار الرياضي هو تطبيق ويب تقدمي (PWA) متطور لحل المسائل الرياضية باستخدام الذكاء الاصطناعي والحلول المحلية المتقدمة. يدعم التطبيق مجموعة واسعة من المواضيع الرياضية بما في ذلك الهندسة والمصفوفات والتفاضل والتكامل والجبر والإحصاء.

## ✨ الميزات الرئيسية

### 🔧 أدوات رياضية متقدمة
- **محلل الهندسة**: حل مسائل المثلثات والدوائر والأشكال الهندسية المتنوعة
- **محلل المصفوفات**: عمليات المصفوفات، إيجاد المحددات، القيم والمتجهات الذاتية
- **محلل التفاضل والتكامل**: المشتقات، التكاملات، النهايات، المجال والمدى
- **الآلة الحاسبة العلمية**: حاسبة متقدمة مع دوال رياضية متنوعة
- **مكتبة تعليمية**: محتوى تعليمي شامل لجميع فروع الرياضيات

### 🎨 واجهة مستخدم حديثة
- تصميم عصري وسهل الاستخدام
- دعم الوضع الليلي/النهاري
- دعم كامل للغة العربية (RTL)
- تصميم متجاوب لجميع الأجهزة

### 🔐 الأمان والخصوصية
- تشفير البيانات الحساسة
- مصادقة آمنة باستخدام Firebase
- فصل كامل للبيانات الحساسة عن الكود
- استخدام متغيرات البيئة للإعدادات

### 📱 تطبيق ويب تقدمي (PWA)
- العمل بدون اتصال بالإنترنت
- قابل للتثبيت على الأجهزة
- تحديثات تلقائية
- أداء عالي مع Service Worker

## 🏗️ البنية المعمارية

### هيكل المشروع

```
webapp/
├── public/
│   ├── css/
│   │   ├── base/
│   │   │   ├── variables.css      # متغيرات CSS
│   │   │   ├── reset.css          # إعادة تعيين الأنماط
│   │   │   └── typography.css     # الطباعة
│   │   ├── components/
│   │   │   ├── buttons.css        # أزرار
│   │   │   ├── modals.css         # نوافذ منبثقة
│   │   │   ├── chat.css           # الدردشة
│   │   │   ├── forms.css          # النماذج
│   │   │   ├── navigation.css     # التنقل
│   │   │   ├── cards.css          # البطاقات
│   │   │   └── workspace.css      # مساحات العمل
│   │   ├── themes/
│   │   │   └── dark-mode.css      # الوضع الليلي
│   │   ├── utilities/
│   │   │   └── utilities.css      # فئات مساعدة
│   │   └── main.css               # ملف CSS الرئيسي
│   │
│   ├── js/
│   │   ├── core/
│   │   │   └── config.js          # التكوين المركزي
│   │   ├── features/
│   │   │   ├── localSolver.js     # المحلل المحلي
│   │   │   ├── geometryWorkspace.js
│   │   │   ├── matrixWorkspace.js
│   │   │   ├── calculusWorkspace.js
│   │   │   └── solvers/
│   │   │       ├── geometrySolver.js
│   │   │       ├── matrixSolver.js
│   │   │       └── calculusSolver.js
│   │   ├── services/
│   │   │   ├── auth.js            # خدمة المصادقة
│   │   │   └── data.js            # خدمة البيانات
│   │   ├── components/
│   │   │   ├── chat.js            # مكون الدردشة
│   │   │   ├── calculator.js      # الحاسبة
│   │   │   ├── drawing.js         # الرسم
│   │   │   └── ui.js              # واجهة المستخدم
│   │   ├── utils/
│   │   │   ├── helpers.js         # وظائف مساعدة
│   │   │   ├── validation.js      # التحقق من البيانات
│   │   │   └── errorHandler.js    # معالجة الأخطاء
│   │   ├── data/
│   │   │   └── libraryData.js     # بيانات المكتبة
│   │   └── app.js                 # نقطة الدخول الرئيسية
│   │
│   ├── icons/                     # أيقونات PWA
│   ├── libs/                      # المكتبات الخارجية
│   ├── manifest.json              # ملف Manifest لـ PWA
│   ├── sw.js                      # Service Worker
│   └── index.html                 # الصفحة الرئيسية
│
├── .gitignore                     # ملفات Git المستبعدة
├── .env.example                   # مثال لمتغيرات البيئة
├── package.json                   # إعدادات المشروع
├── wrangler.jsonc                 # إعدادات Cloudflare
└── README.md                      # هذا الملف
```

## 🚀 البدء السريع

### المتطلبات الأساسية

- Node.js 18 أو أحدث
- حساب Firebase (للمصادقة وتخزين البيانات)
- حساب Cloudflare (للنشر - اختياري)

### التثبيت

1. **استنساخ المشروع**
```bash
git clone <repository-url>
cd webapp
```

2. **تثبيت التبعيات**
```bash
npm install
```

3. **إعداد متغيرات البيئة**
```bash
cp .env.example .env
# قم بتعديل .env وأضف بيانات Firebase الخاصة بك
```

4. **تشغيل التطبيق محليًا**
```bash
npm run dev
```

التطبيق سيعمل الآن على `http://localhost:3000`

### النشر

#### النشر على Cloudflare Pages

```bash
# إعداد Cloudflare (مرة واحدة فقط)
npx wrangler login

# نشر التطبيق
npm run deploy
```

## 🔧 التكوين

### متغيرات البيئة

أنشئ ملف `.env` بناءً على `.env.example`:

```env
# Firebase Configuration
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
FIREBASE_MEASUREMENT_ID=your_measurement_id

# App Configuration
APP_VERSION=2.0.0
APP_ENV=production

# Features
ENABLE_AUTH=true
ENABLE_OFFLINE=true
ENABLE_PWA=true
```

### تكوين Firebase

1. أنشئ مشروعًا جديدًا في [Firebase Console](https://console.firebase.google.com)
2. فعّل Authentication (البريد الإلكتروني/كلمة المرور)
3. أنشئ قاعدة بيانات Firestore
4. انسخ إعدادات Firebase إلى ملف `.env`

## 📚 الاستخدام

### المحلل المحلي

التطبيق يحتوي على محلل محلي قوي يعمل دون الحاجة للإنترنت:

```javascript
// مثال على استخدام محلل الهندسة
const problem = {
    type: 'structured_problem',
    tool: 'geometry_solver',
    shape: 'triangle',
    givens: {
        sides: { a: 3, b: 4 },
        angles: { C: 90 }
    },
    solve_for: { type: 'side', target: 'c' }
};

const solution = localSolver.solve(problem);
```

### الأدوات المتاحة

1. **محلل الهندسة** (`geometrySolver`)
   - المثلثات
   - الدوائر
   - المضلعات
   - حساب المساحات والمحيطات

2. **محلل المصفوفات** (`matrixSolver`)
   - عمليات المصفوفات الأساسية
   - المحددات
   - القيم الذاتية والمتجهات الذاتية
   - حل المعادلات الخطية

3. **محلل التفاضل والتكامل** (`calculusSolver`)
   - المشتقات
   - التكاملات المحددة وغير المحددة
   - النهايات
   - المجال والمدى

## 🛡️ الأمان

### أفضل الممارسات المطبقة

- ✅ فصل بيانات Firebase عن الكود المصدري
- ✅ استخدام متغيرات البيئة
- ✅ تعقيم جميع مدخلات المستخدم
- ✅ التحقق من البيانات قبل المعالجة
- ✅ معالجة الأخطاء بشكل آمن
- ✅ HTTPS فقط في الإنتاج
- ✅ Content Security Policy (CSP)

## 🎨 التخصيص

### تغيير الألوان

عدّل ملف `public/css/base/variables.css`:

```css
:root {
    --primary-color: #667eea;
    --primary-hover: #5568d3;
    /* ... */
}
```

### إضافة ميزة جديدة

1. أنشئ ملف الميزة في `public/js/features/`
2. أضف الأنماط في `public/css/components/`
3. سجّل الميزة في `config.js`
4. استوردها في `app.js`

## 🧪 الاختبار

```bash
# اختبار محلي
npm run dev
curl http://localhost:3000

# اختبار البناء
npm run build
npm run preview
```

## 📈 الأداء

- ⚡ تحميل أولي سريع (<3s)
- 📦 حجم صغير للحزمة
- 🔄 تحديثات تلقائية
- 💾 تخزين مؤقت ذكي
- 🚀 عمل بدون اتصال

## 🤝 المساهمة

المساهمات مرحب بها! يرجى:

1. Fork المشروع
2. إنشاء فرع للميزة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push إلى الفرع (`git push origin feature/AmazingFeature`)
5. فتح Pull Request

## 📝 الترخيص

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 التواصل

- **Email**: support@math-assistant.com
- **Website**: https://math-assistant.pages.dev
- **GitHub**: https://github.com/yourusername/math-assistant

## 🙏 شكر وتقدير

- [Math.js](https://mathjs.org/) - مكتبة الرياضيات
- [KaTeX](https://katex.org/) - عرض المعادلات الرياضية
- [Firebase](https://firebase.google.com/) - Backend كخدمة
- [Cloudflare Pages](https://pages.cloudflare.com/) - استضافة سريعة

---

صنع بـ ❤️ لمحبي الرياضيات
