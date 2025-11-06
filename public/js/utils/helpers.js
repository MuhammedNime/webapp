// ==================== HELPER UTILITIES ====================
// وظائف مساعدة عامة للتطبيق

export const helpers = {
    /**
     * تنظيف وتعقيم مدخلات المستخدم
     * @param {string} input - النص المراد تنظيفه
     * @returns {string} - النص المنظف
     */
    sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        
        // إزالة HTML tags خطيرة
        const div = document.createElement('div');
        div.textContent = input;
        let sanitized = div.innerHTML;
        
        // إزالة scripts و event handlers
        sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/javascript:/gi, '');
        
        return sanitized.trim();
    },

    /**
     * التحقق من صحة عنوان البريد الإلكتروني
     * @param {string} email - البريد الإلكتروني
     * @returns {boolean}
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * التحقق من صحة كلمة المرور
     * @param {string} password - كلمة المرور
     * @returns {object} - {valid: boolean, errors: string[]}
     */
    validatePassword(password) {
        const errors = [];
        
        if (password.length < 6) {
            errors.push('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        }
        
        if (!/[A-Z]/.test(password)) {
            errors.push('يجب أن تحتوي على حرف كبير واحد على الأقل');
        }
        
        if (!/[0-9]/.test(password)) {
            errors.push('يجب أن تحتوي على رقم واحد على الأقل');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * تنسيق التاريخ
     * @param {Date|string|number} date - التاريخ
     * @param {string} format - نمط التنسيق (short, medium, long)
     * @returns {string}
     */
    formatDate(date, format = 'medium') {
        const d = new Date(date);
        
        if (isNaN(d.getTime())) {
            return 'تاريخ غير صالح';
        }
        
        const options = {
            short: { year: 'numeric', month: 'numeric', day: 'numeric' },
            medium: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
            long: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        };
        
        return d.toLocaleDateString('ar-SA', options[format] || options.medium);
    },

    /**
     * تنسيق الوقت النسبي (منذ ...)
     * @param {Date|string|number} date - التاريخ
     * @returns {string}
     */
    timeAgo(date) {
        const now = new Date();
        const past = new Date(date);
        const seconds = Math.floor((now - past) / 1000);
        
        const intervals = {
            سنة: 31536000,
            شهر: 2592000,
            أسبوع: 604800,
            يوم: 86400,
            ساعة: 3600,
            دقيقة: 60,
            ثانية: 1
        };
        
        for (const [name, secondsInInterval] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInInterval);
            
            if (interval >= 1) {
                return interval === 1 
                    ? `منذ ${name} واحدة` 
                    : `منذ ${interval} ${name}`;
            }
        }
        
        return 'الآن';
    },

    /**
     * تحويل Base64 إلى Blob
     * @param {string} base64 - سلسلة Base64
     * @param {string} mimeType - نوع MIME
     * @returns {Blob}
     */
    base64ToBlob(base64, mimeType = 'image/png') {
        const byteString = atob(base64.split(',')[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        
        return new Blob([ab], { type: mimeType });
    },

    /**
     * تحميل ملف
     * @param {Blob|string} content - محتوى الملف
     * @param {string} filename - اسم الملف
     * @param {string} mimeType - نوع MIME
     */
    downloadFile(content, filename, mimeType = 'text/plain') {
        const blob = content instanceof Blob 
            ? content 
            : new Blob([content], { type: mimeType });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * نسخ النص إلى الحافظة
     * @param {string} text - النص المراد نسخه
     * @returns {Promise<boolean>}
     */
    async copyToClipboard(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // Fallback للمتصفحات القديمة
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                document.body.appendChild(textArea);
                textArea.select();
                const success = document.execCommand('copy');
                document.body.removeChild(textArea);
                return success;
            }
        } catch (error) {
            console.error('❌ Copy failed:', error);
            return false;
        }
    },

    /**
     * Debounce function
     * @param {Function} func - الدالة المراد تأخيرها
     * @param {number} wait - وقت الانتظار بالميلي ثانية
     * @returns {Function}
     */
    debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function
     * @param {Function} func - الدالة المراد تحديدها
     * @param {number} limit - الحد الزمني بالميلي ثانية
     * @returns {Function}
     */
    throttle(func, limit = 100) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * توليد معرف فريد
     * @returns {string}
     */
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },

    /**
     * تحويل الكائن إلى query string
     * @param {object} params - المعاملات
     * @returns {string}
     */
    toQueryString(params) {
        return Object.keys(params)
            .filter(key => params[key] !== null && params[key] !== undefined)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join('&');
    },

    /**
     * تحليل query string إلى كائن
     * @param {string} queryString - سلسلة الاستعلام
     * @returns {object}
     */
    parseQueryString(queryString) {
        const params = {};
        const pairs = (queryString[0] === '?' ? queryString.substr(1) : queryString).split('&');
        
        for (const pair of pairs) {
            const [key, value] = pair.split('=');
            if (key) {
                params[decodeURIComponent(key)] = decodeURIComponent(value || '');
            }
        }
        
        return params;
    },

    /**
     * التحقق من وجود ميزة في المتصفح
     * @param {string} feature - اسم الميزة
     * @returns {boolean}
     */
    isFeatureSupported(feature) {
        const features = {
            localStorage: () => {
                try {
                    const test = '__test__';
                    localStorage.setItem(test, test);
                    localStorage.removeItem(test);
                    return true;
                } catch (e) {
                    return false;
                }
            },
            serviceWorker: () => 'serviceWorker' in navigator,
            webGL: () => {
                try {
                    const canvas = document.createElement('canvas');
                    return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
                } catch (e) {
                    return false;
                }
            },
            clipboard: () => !!navigator.clipboard,
            notifications: () => 'Notification' in window,
            geolocation: () => 'geolocation' in navigator
        };
        
        return features[feature] ? features[feature]() : false;
    },

    /**
     * تقييد رقم ضمن نطاق
     * @param {number} value - القيمة
     * @param {number} min - الحد الأدنى
     * @param {number} max - الحد الأقصى
     * @returns {number}
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * تقريب رقم إلى عدد محدد من الأرقام العشرية
     * @param {number} value - القيمة
     * @param {number} decimals - عدد الأرقام العشرية
     * @returns {number}
     */
    round(value, decimals = 2) {
        return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    },

    /**
     * تحويل الحجم بالبايت إلى نص قابل للقراءة
     * @param {number} bytes - الحجم بالبايت
     * @returns {string}
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 بايت';
        
        const k = 1024;
        const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت', 'تيرابايت'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    },

    /**
     * تأخير تنفيذ (Sleep)
     * @param {number} ms - المدة بالميلي ثانية
     * @returns {Promise}
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * إعادة المحاولة مع Exponential Backoff
     * @param {Function} fn - الدالة المراد تنفيذها
     * @param {number} maxRetries - أقصى عدد محاولات
     * @param {number} delay - التأخير الأولي
     * @returns {Promise}
     */
    async retryWithBackoff(fn, maxRetries = 3, delay = 1000) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await fn();
            } catch (error) {
                if (i === maxRetries - 1) throw error;
                await this.sleep(delay * Math.pow(2, i));
            }
        }
    }
};

export default helpers;
