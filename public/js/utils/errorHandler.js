// ==================== ERROR HANDLER ====================
// إدارة الأخطاء بشكل مركزي

export const errorHandler = {
    /**
     * تسجيل الأخطاء
     */
    logs: [],
    maxLogs: 100,

    /**
     * أنواع الأخطاء
     */
    ErrorTypes: {
        VALIDATION: 'validation',
        NETWORK: 'network',
        AUTH: 'auth',
        PERMISSION: 'permission',
        NOT_FOUND: 'not_found',
        SERVER: 'server',
        CLIENT: 'client',
        UNKNOWN: 'unknown'
    },

    /**
     * معالجة خطأ
     * @param {Error|string} error - الخطأ
     * @param {string} type - نوع الخطأ
     * @param {object} context - السياق الإضافي
     */
    handle(error, type = this.ErrorTypes.UNKNOWN, context = {}) {
        const errorInfo = {
            message: this.getErrorMessage(error),
            type,
            timestamp: new Date().toISOString(),
            context,
            stack: error?.stack || new Error().stack
        };

        // تسجيل الخطأ
        this.log(errorInfo);

        // عرض رسالة للمستخدم
        this.showUserMessage(errorInfo);

        // إرسال إلى خدمة المراقبة (إذا كانت متوفرة)
        this.reportToMonitoring(errorInfo);

        return errorInfo;
    },

    /**
     * استخراج رسالة الخطأ
     * @param {Error|string} error - الخطأ
     * @returns {string}
     */
    getErrorMessage(error) {
        if (typeof error === 'string') return error;
        if (error instanceof Error) return error.message;
        if (error?.message) return error.message;
        return 'حدث خطأ غير متوقع';
    },

    /**
     * تسجيل الخطأ
     * @param {object} errorInfo - معلومات الخطأ
     */
    log(errorInfo) {
        // إضافة إلى المصفوفة
        this.logs.unshift(errorInfo);

        // الحفاظ على الحد الأقصى
        if (this.logs.length > this.maxLogs) {
            this.logs = this.logs.slice(0, this.maxLogs);
        }

        // تسجيل في console للتطوير
        if (window.config?.dev?.debug) {
            console.error('❌ Error:', errorInfo);
        }

        // حفظ في localStorage للتحليل
        try {
            const recentErrors = this.logs.slice(0, 10);
            localStorage.setItem('app_error_logs', JSON.stringify(recentErrors));
        } catch (e) {
            console.warn('⚠️ Failed to save error logs:', e);
        }
    },

    /**
     * عرض رسالة للمستخدم
     * @param {object} errorInfo - معلومات الخطأ
     */
    showUserMessage(errorInfo) {
        const userMessages = {
            [this.ErrorTypes.VALIDATION]: 'الرجاء التحقق من البيانات المدخلة',
            [this.ErrorTypes.NETWORK]: 'فشل الاتصال بالإنترنت، يرجى المحاولة مرة أخرى',
            [this.ErrorTypes.AUTH]: 'فشلت عملية المصادقة، يرجى تسجيل الدخول مرة أخرى',
            [this.ErrorTypes.PERMISSION]: 'ليس لديك صلاحية للقيام بهذا الإجراء',
            [this.ErrorTypes.NOT_FOUND]: 'العنصر المطلوب غير موجود',
            [this.ErrorTypes.SERVER]: 'حدث خطأ في الخادم، يرجى المحاولة لاحقًا',
            [this.ErrorTypes.CLIENT]: errorInfo.message,
            [this.ErrorTypes.UNKNOWN]: 'حدث خطأ غير متوقع'
        };

        const message = userMessages[errorInfo.type] || userMessages[this.ErrorTypes.UNKNOWN];

        // استخدام نظام الإشعارات في التطبيق
        if (window.MathApp?.ui?.showToast) {
            window.MathApp.ui.showToast(message, 'error');
        } else {
            // Fallback إلى alert
            console.error(message);
        }
    },

    /**
     * إرسال إلى خدمة المراقبة
     * @param {object} errorInfo - معلومات الخطأ
     */
    reportToMonitoring(errorInfo) {
        // يمكن دمج مع خدمات مثل Sentry, LogRocket, إلخ
        if (window.config?.features?.enableErrorReporting) {
            // TODO: إرسال إلى خدمة خارجية
            // مثال: Sentry.captureException(errorInfo);
        }
    },

    /**
     * معالجة خطأ شبكة (Network Error)
     * @param {Error} error - الخطأ
     * @param {string} url - العنوان
     * @returns {object}
     */
    handleNetworkError(error, url) {
        return this.handle(error, this.ErrorTypes.NETWORK, { url });
    },

    /**
     * معالجة خطأ مصادقة (Auth Error)
     * @param {Error} error - الخطأ
     * @returns {object}
     */
    handleAuthError(error) {
        // إعادة توجيه لصفحة تسجيل الدخول
        if (window.MathApp?.auth?.openModal) {
            window.MathApp.auth.openModal('login');
        }
        
        return this.handle(error, this.ErrorTypes.AUTH);
    },

    /**
     * معالجة خطأ التحقق (Validation Error)
     * @param {object} errors - أخطاء التحقق
     * @param {string} formName - اسم النموذج
     * @returns {object}
     */
    handleValidationError(errors, formName = '') {
        const message = Object.values(errors).flat().join(', ');
        return this.handle(message, this.ErrorTypes.VALIDATION, { formName, errors });
    },

    /**
     * معالجة خطأ Firebase
     * @param {Error} error - خطأ Firebase
     * @returns {object}
     */
    handleFirebaseError(error) {
        const firebaseMessages = {
            'auth/user-not-found': 'المستخدم غير موجود',
            'auth/wrong-password': 'كلمة المرور غير صحيحة',
            'auth/email-already-in-use': 'البريد الإلكتروني مستخدم بالفعل',
            'auth/weak-password': 'كلمة المرور ضعيفة جدًا',
            'auth/invalid-email': 'البريد الإلكتروني غير صالح',
            'auth/user-disabled': 'تم تعطيل هذا الحساب',
            'auth/too-many-requests': 'تم تجاوز عدد المحاولات، يرجى المحاولة لاحقًا',
            'auth/network-request-failed': 'فشل الاتصال بالإنترنت',
            'permission-denied': 'ليس لديك صلاحية الوصول',
            'not-found': 'البيانات غير موجودة',
            'already-exists': 'البيانات موجودة بالفعل'
        };

        const code = error.code;
        const message = firebaseMessages[code] || error.message;

        return this.handle(message, this.ErrorTypes.AUTH, { firebaseCode: code });
    },

    /**
     * معالجة خطأ HTTP
     * @param {Response} response - استجابة HTTP
     * @returns {object}
     */
    async handleHTTPError(response) {
        const statusMessages = {
            400: 'طلب غير صالح',
            401: 'غير مصرح، يرجى تسجيل الدخول',
            403: 'ممنوع، ليس لديك صلاحية',
            404: 'غير موجود',
            408: 'انتهت مهلة الطلب',
            429: 'تم تجاوز عدد الطلبات',
            500: 'خطأ في الخادم',
            502: 'بوابة غير صالحة',
            503: 'الخدمة غير متوفرة',
            504: 'انتهت مهلة البوابة'
        };

        const status = response.status;
        const message = statusMessages[status] || `خطأ HTTP: ${status}`;

        let details;
        try {
            details = await response.json();
        } catch {
            details = await response.text();
        }

        const type = status >= 500 
            ? this.ErrorTypes.SERVER 
            : status === 401 
            ? this.ErrorTypes.AUTH 
            : this.ErrorTypes.CLIENT;

        return this.handle(message, type, { status, details, url: response.url });
    },

    /**
     * Wrapper آمن لتنفيذ دالة async
     * @param {Function} fn - الدالة المراد تنفيذها
     * @param {object} errorContext - السياق الإضافي
     * @returns {Promise}
     */
    async tryCatch(fn, errorContext = {}) {
        try {
            return await fn();
        } catch (error) {
            this.handle(error, this.ErrorTypes.CLIENT, errorContext);
            throw error;
        }
    },

    /**
     * الحصول على سجل الأخطاء
     * @param {number} limit - عدد الأخطاء
     * @returns {Array}
     */
    getLogs(limit = 10) {
        return this.logs.slice(0, limit);
    },

    /**
     * مسح سجل الأخطاء
     */
    clearLogs() {
        this.logs = [];
        try {
            localStorage.removeItem('app_error_logs');
        } catch (e) {
            console.warn('⚠️ Failed to clear error logs:', e);
        }
    },

    /**
     * تهيئة معالج الأخطاء العالمي
     */
    initGlobalHandler() {
        // معالجة الأخطاء غير المعالجة
        window.addEventListener('error', (event) => {
            this.handle(event.error, this.ErrorTypes.CLIENT, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });

        // معالجة الوعود المرفوضة غير المعالجة
        window.addEventListener('unhandledrejection', (event) => {
            this.handle(event.reason, this.ErrorTypes.CLIENT, {
                promise: 'Unhandled Promise Rejection'
            });
        });

        console.log('✅ Global error handler initialized');
    }
};

export default errorHandler;
