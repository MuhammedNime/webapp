// ==================== INITIALIZATION SCRIPT ====================
// تهيئة التطبيق مع الوحدات الجديدة

// استيراد الوحدات الأساسية
import config from './core/config.js';
import { helpers } from './utils/helpers.js';
import { validation } from './utils/validation.js';
import { errorHandler } from './utils/errorHandler.js';

// تهيئة معالج الأخطاء العالمي
errorHandler.initGlobalHandler();

// إتاحة الوحدات عالمياً للاستخدام
window.config = config;
window.helpers = helpers;
window.validation = validation;
window.errorHandler = errorHandler;

// تسجيل الدخول
console.log(`
╔══════════════════════════════════════════════╗
║   المستشار الرياضي - Math Assistant AI    ║
║            Version ${config.app.version}            ║
╚══════════════════════════════════════════════╝
`);

console.log('✅ Core modules loaded');
console.log('✅ Utilities initialized');
console.log('✅ Error handler active');

// تطبيق الثيم المحفوظ
config.theme.apply?.();

// تهيئة Service Worker
if ('serviceWorker' in navigator && config.features.enablePWA) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('✅ Service Worker registered:', registration.scope);
                
                // التحقق من التحديثات
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            if (confirm('تحديث جديد متوفر! هل تريد تحديث التطبيق؟')) {
                                newWorker.postMessage({ type: 'SKIP_WAITING' });
                                window.location.reload();
                            }
                        }
                    });
                });
            })
            .catch(error => {
                console.error('❌ Service Worker registration failed:', error);
            });
    });
}

// معالجة تحميل Firebase config بشكل آمن
window.initFirebaseConfig = function(firebaseConfig) {
    if (config.initFirebase(firebaseConfig)) {
        console.log('✅ Firebase config initialized');
        return true;
    }
    return false;
};

// Export للاستخدام في app.js
export { config, helpers, validation, errorHandler };
