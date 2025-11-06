// ==================== CONFIGURATION MODULE ====================
// التكوين المركزي للتطبيق - مع فصل البيانات الحساسة

export const config = {
    // App Information
    app: {
        name: 'المستشار الرياضي - Math Assistant AI',
        shortName: 'المستشار الرياضي',
        version: '2.0.0',
        lang: 'ar',
        dir: 'rtl',
        description: 'مساعدك الذكي لحل جميع مسائل الرياضيات بالذكاء الاصطناعي'
    },

    // Theme Settings
    theme: {
        primaryColor: '#667eea',
        backgroundColor: '#ffffff',
        darkMode: localStorage.getItem('theme') === 'dark' || false
    },

    // Local Solver Settings
    solver: {
        enabled: true,
        maxIterations: 1000,
        precision: 6,
        timeout: 5000, // milliseconds
        supportedTypes: ['geometry', 'matrix', 'calculus', 'algebra', 'statistics']
    },

    // Cache Settings
    cache: {
        enabled: true,
        version: '2.0.0',
        staticCacheName: 'math-static-v2.0.0',
        runtimeCacheName: 'math-runtime-v2.0.0',
        apiCacheName: 'math-api-v2.0.0',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    },

    // API Settings (يجب تعيينها من متغيرات البيئة)
    api: {
        // Firebase config - يجب تحميلها من .env أو server-side
        firebase: null, // سيتم تحميلها ديناميكيًا
        
        // External APIs
        mathjs: {
            cdn: 'https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.11.0/math.min.js'
        },
        katex: {
            css: 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css',
            js: 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js'
        }
    },

    // Feature Flags
    features: {
        enableAuth: true,
        enableChat: true,
        enableDrawing: true,
        enableCalculator: true,
        enableLibrary: true,
        enableGeometryWorkspace: true,
        enableMatrixWorkspace: true,
        enableCalculusWorkspace: true,
        enableOfflineMode: true,
        enablePWA: true
    },

    // Security Settings
    security: {
        enableCSP: true,
        allowedOrigins: [],
        sanitizeInput: true,
        maxFileSize: 5 * 1024 * 1024, // 5MB
        allowedFileTypes: ['image/png', 'image/jpeg', 'image/gif', 'application/pdf']
    },

    // Performance Settings
    performance: {
        enableLazyLoading: true,
        debounceDelay: 300,
        throttleDelay: 100,
        maxChatMessages: 100
    },

    // UI Settings
    ui: {
        animationDuration: 300,
        toastDuration: 3000,
        modalTransition: 'fade',
        scrollBehavior: 'smooth'
    },

    // Development Settings
    dev: {
        debug: false,
        verbose: false,
        mockData: false
    },

    /**
     * تحميل إعدادات Firebase بشكل آمن
     * يجب استدعاء هذه الدالة مع البيانات من server-side
     */
    initFirebase(firebaseConfig) {
        if (!firebaseConfig) {
            console.warn('⚠️ Firebase config not provided');
            return false;
        }

        // التحقق من صحة البيانات
        const requiredFields = ['apiKey', 'authDomain', 'projectId'];
        const hasAllFields = requiredFields.every(field => firebaseConfig[field]);
        
        if (!hasAllFields) {
            console.error('❌ Invalid Firebase config - missing required fields');
            return false;
        }

        this.api.firebase = firebaseConfig;
        console.log('✅ Firebase config loaded successfully');
        return true;
    },

    /**
     * الحصول على إعداد محدد بأمان
     */
    get(path, defaultValue = null) {
        try {
            const keys = path.split('.');
            let value = this;
            
            for (const key of keys) {
                if (value && typeof value === 'object' && key in value) {
                    value = value[key];
                } else {
                    return defaultValue;
                }
            }
            
            return value;
        } catch (error) {
            console.error('❌ Config get error:', error);
            return defaultValue;
        }
    },

    /**
     * تحديث إعداد معين
     */
    set(path, value) {
        try {
            const keys = path.split('.');
            const lastKey = keys.pop();
            let obj = this;
            
            for (const key of keys) {
                if (!(key in obj)) {
                    obj[key] = {};
                }
                obj = obj[key];
            }
            
            obj[lastKey] = value;
            return true;
        } catch (error) {
            console.error('❌ Config set error:', error);
            return false;
        }
    },

    /**
     * تمكين وضع التطوير
     */
    enableDebugMode() {
        this.dev.debug = true;
        this.dev.verbose = true;
        console.log('🐛 Debug mode enabled');
    },

    /**
     * تعطيل ميزة معينة
     */
    disableFeature(featureName) {
        if (featureName in this.features) {
            this.features[featureName] = false;
            console.log(`⚠️ Feature disabled: ${featureName}`);
        }
    },

    /**
     * التحقق من تمكين ميزة
     */
    isFeatureEnabled(featureName) {
        return this.features[featureName] === true;
    }
};

// تصدير كائن للاستخدام العام
export default config;
