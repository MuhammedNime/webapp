// ==================== SECURE AUTH MODULE ====================
// نسخة آمنة من auth.js بدون بيانات حساسة مكشوفة

export const authSecure = {
    firebaseConfig: null,
    currentMode: 'login',
    currentUser: null,

    /**
     * تحميل Firebase config بشكل آمن
     */
    loadFirebaseConfig() {
        // المحاولة 1: من window.config
        if (window.config?.api?.firebase) {
            return window.config.api.firebase;
        }

        // المحاولة 2: من متغيرات البيئة (يجب تحميلها من server-side)
        if (typeof process !== 'undefined' && process.env) {
            return {
                apiKey: process.env.FIREBASE_API_KEY,
                authDomain: process.env.FIREBASE_AUTH_DOMAIN,
                projectId: process.env.FIREBASE_PROJECT_ID,
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
                messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
                appId: process.env.FIREBASE_APP_ID,
                measurementId: process.env.FIREBASE_MEASUREMENT_ID
            };
        }

        // المحاولة 3: من localStorage (للتطوير فقط - غير آمن للإنتاج!)
        try {
            const storedConfig = localStorage.getItem('firebase_config');
            if (storedConfig) {
                console.warn('⚠️ Loading Firebase config from localStorage (Dev only!)');
                return JSON.parse(storedConfig);
            }
        } catch (e) {
            console.warn('Failed to load config from localStorage:', e);
        }

        return null;
    },

    /**
     * حفظ Firebase config (للتطوير فقط!)
     */
    saveFirebaseConfigToLocalStorage(config) {
        if (window.config?.dev?.debug) {
            try {
                localStorage.setItem('firebase_config', JSON.stringify(config));
                console.log('✅ Firebase config saved to localStorage (Dev only!)');
            } catch (e) {
                console.error('Failed to save config:', e);
            }
        }
    },

    /**
     * تهيئة Firebase
     */
    initFirebase(customConfig = null) {
        // استخدام config مخصص أو تحميل من المصادر المتاحة
        this.firebaseConfig = customConfig || this.loadFirebaseConfig();

        if (!this.firebaseConfig) {
            console.error('❌ Firebase config not found! Auth features disabled.');
            console.info('💡 Please set up Firebase config in one of these ways:');
            console.info('   1. Use window.config.initFirebase(firebaseConfig)');
            console.info('   2. Set environment variables');
            console.info('   3. For dev: use authSecure.saveFirebaseConfigToLocalStorage(config)');
            return false;
        }

        // التحقق من صحة البيانات
        const requiredFields = ['apiKey', 'authDomain', 'projectId'];
        const hasAllFields = requiredFields.every(field => this.firebaseConfig[field]);

        if (!hasAllFields) {
            console.error('❌ Invalid Firebase config - missing required fields');
            return false;
        }

        // تهيئة Firebase
        try {
            if (!firebase.apps.length) {
                firebase.initializeApp(this.firebaseConfig);
                console.log('✅ Firebase initialized successfully');
            }

            // مراقبة حالة المصادقة
            firebase.auth().onAuthStateChanged((user) => {
                this.currentUser = user;
                this.renderStatus();
                if (user) {
                    console.log("✅ User logged in:", user.email);
                } else {
                    console.log("👤 Guest mode active");
                }
            });

            return true;
        } catch (error) {
            console.error('❌ Firebase initialization failed:', error);
            if (window.errorHandler) {
                window.errorHandler.handleFirebaseError(error);
            }
            return false;
        }
    },

    /**
     * عرض حالة المصادقة
     */
    renderStatus() {
        if (typeof window.MathApp?.auth?.renderStatus === 'function') {
            window.MathApp.auth.renderStatus();
        }
    },

    /**
     * تسجيل الدخول
     */
    async login(email, password) {
        try {
            // التحقق من المدخلات
            if (window.validation) {
                const emailValidation = window.validation.validateField(email, { required: true, email: true });
                const passwordValidation = window.validation.validateField(password, { required: true, minLength: 6 });

                if (!emailValidation.valid || !passwordValidation.valid) {
                    throw new Error([...emailValidation.errors, ...passwordValidation.errors].join(', '));
                }
            }

            // تسجيل الدخول
            const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
            console.log('✅ Login successful:', userCredential.user.email);
            return userCredential.user;
        } catch (error) {
            console.error('❌ Login failed:', error);
            if (window.errorHandler) {
                window.errorHandler.handleFirebaseError(error);
            }
            throw error;
        }
    },

    /**
     * التسجيل
     */
    async signup(email, password, displayName = '') {
        try {
            // التحقق من المدخلات
            if (window.validation) {
                const emailValidation = window.validation.validateField(email, { required: true, email: true });
                const passwordResult = window.validation.validatePassword(password);

                if (!emailValidation.valid || !passwordResult.valid) {
                    throw new Error([...emailValidation.errors, ...passwordResult.errors].join(', '));
                }
            }

            // إنشاء الحساب
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
            
            // تحديث الاسم
            if (displayName) {
                await userCredential.user.updateProfile({ displayName });
            }

            console.log('✅ Signup successful:', userCredential.user.email);
            return userCredential.user;
        } catch (error) {
            console.error('❌ Signup failed:', error);
            if (window.errorHandler) {
                window.errorHandler.handleFirebaseError(error);
            }
            throw error;
        }
    },

    /**
     * تسجيل الخروج
     */
    async logout() {
        try {
            await firebase.auth().signOut();
            console.log('✅ Logout successful');
            return true;
        } catch (error) {
            console.error('❌ Logout failed:', error);
            if (window.errorHandler) {
                window.errorHandler.handle(error, window.errorHandler.ErrorTypes.AUTH);
            }
            throw error;
        }
    },

    /**
     * إعادة تعيين كلمة المرور
     */
    async resetPassword(email) {
        try {
            if (window.validation) {
                const validation = window.validation.validateField(email, { required: true, email: true });
                if (!validation.valid) {
                    throw new Error(validation.errors.join(', '));
                }
            }

            await firebase.auth().sendPasswordResetEmail(email);
            console.log('✅ Password reset email sent');
            return true;
        } catch (error) {
            console.error('❌ Password reset failed:', error);
            if (window.errorHandler) {
                window.errorHandler.handleFirebaseError(error);
            }
            throw error;
        }
    },

    /**
     * التحقق من حالة المصادقة
     */
    isAuthenticated() {
        return !!this.currentUser;
    },

    /**
     * الحصول على المستخدم الحالي
     */
    getCurrentUser() {
        return this.currentUser;
    }
};

export default authSecure;
