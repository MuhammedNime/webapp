// ==================== VALIDATION UTILITIES ====================
// وظائف التحقق من صحة البيانات

export const validation = {
    /**
     * قواعد التحقق المخصصة
     */
    rules: {
        required: (value) => {
            if (value === null || value === undefined) return false;
            if (typeof value === 'string') return value.trim().length > 0;
            if (Array.isArray(value)) return value.length > 0;
            return true;
        },

        email: (value) => {
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return regex.test(value);
        },

        minLength: (value, length) => {
            return typeof value === 'string' && value.length >= length;
        },

        maxLength: (value, length) => {
            return typeof value === 'string' && value.length <= length;
        },

        min: (value, min) => {
            return typeof value === 'number' && value >= min;
        },

        max: (value, max) => {
            return typeof value === 'number' && value <= max;
        },

        pattern: (value, regex) => {
            if (typeof regex === 'string') regex = new RegExp(regex);
            return regex.test(value);
        },

        numeric: (value) => {
            return !isNaN(value) && !isNaN(parseFloat(value));
        },

        integer: (value) => {
            return Number.isInteger(Number(value));
        },

        url: (value) => {
            try {
                new URL(value);
                return true;
            } catch {
                return false;
            }
        },

        phone: (value) => {
            // رقم هاتف سعودي
            const saudiPhoneRegex = /^(009665|9665|\+9665|05|5)(5|0|3|6|4|9|1|8|7)([0-9]{7})$/;
            return saudiPhoneRegex.test(value);
        }
    },

    /**
     * رسائل الخطأ الافتراضية
     */
    messages: {
        required: 'هذا الحقل مطلوب',
        email: 'البريد الإلكتروني غير صالح',
        minLength: 'يجب أن يكون الطول {length} أحرف على الأقل',
        maxLength: 'يجب ألا يتجاوز الطول {length} أحرف',
        min: 'القيمة يجب أن تكون {min} على الأقل',
        max: 'القيمة يجب ألا تتجاوز {max}',
        pattern: 'التنسيق غير صالح',
        numeric: 'يجب أن تكون القيمة رقمية',
        integer: 'يجب أن تكون القيمة عددًا صحيحًا',
        url: 'عنوان URL غير صالح',
        phone: 'رقم الهاتف غير صالح',
        match: 'القيم غير متطابقة'
    },

    /**
     * التحقق من حقل واحد
     * @param {any} value - القيمة المراد التحقق منها
     * @param {object} rules - قواعد التحقق
     * @returns {object} - {valid: boolean, errors: string[]}
     */
    validateField(value, rules) {
        const errors = [];

        for (const [ruleName, ruleValue] of Object.entries(rules)) {
            if (ruleName === 'required' && ruleValue) {
                if (!this.rules.required(value)) {
                    errors.push(this.messages.required);
                }
            } else if (ruleName === 'minLength' && value) {
                if (!this.rules.minLength(value, ruleValue)) {
                    errors.push(this.messages.minLength.replace('{length}', ruleValue));
                }
            } else if (ruleName === 'maxLength' && value) {
                if (!this.rules.maxLength(value, ruleValue)) {
                    errors.push(this.messages.maxLength.replace('{length}', ruleValue));
                }
            } else if (ruleName === 'min' && value !== null && value !== undefined) {
                if (!this.rules.min(Number(value), ruleValue)) {
                    errors.push(this.messages.min.replace('{min}', ruleValue));
                }
            } else if (ruleName === 'max' && value !== null && value !== undefined) {
                if (!this.rules.max(Number(value), ruleValue)) {
                    errors.push(this.messages.max.replace('{max}', ruleValue));
                }
            } else if (ruleName === 'pattern' && value) {
                if (!this.rules.pattern(value, ruleValue)) {
                    errors.push(this.messages.pattern);
                }
            } else if (ruleName === 'email' && ruleValue && value) {
                if (!this.rules.email(value)) {
                    errors.push(this.messages.email);
                }
            } else if (ruleName === 'numeric' && ruleValue && value) {
                if (!this.rules.numeric(value)) {
                    errors.push(this.messages.numeric);
                }
            } else if (ruleName === 'integer' && ruleValue && value) {
                if (!this.rules.integer(value)) {
                    errors.push(this.messages.integer);
                }
            } else if (ruleName === 'url' && ruleValue && value) {
                if (!this.rules.url(value)) {
                    errors.push(this.messages.url);
                }
            } else if (ruleName === 'phone' && ruleValue && value) {
                if (!this.rules.phone(value)) {
                    errors.push(this.messages.phone);
                }
            }
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * التحقق من نموذج كامل
     * @param {object} formData - بيانات النموذج
     * @param {object} schema - مخطط التحقق
     * @returns {object} - {valid: boolean, errors: object}
     */
    validateForm(formData, schema) {
        const errors = {};
        let isValid = true;

        for (const [fieldName, rules] of Object.entries(schema)) {
            const value = formData[fieldName];
            const result = this.validateField(value, rules);

            if (!result.valid) {
                errors[fieldName] = result.errors;
                isValid = false;
            }
        }

        return {
            valid: isValid,
            errors
        };
    },

    /**
     * التحقق من تطابق حقلين
     * @param {any} value1 - القيمة الأولى
     * @param {any} value2 - القيمة الثانية
     * @returns {boolean}
     */
    match(value1, value2) {
        return value1 === value2;
    },

    /**
     * التحقق من صحة تعبير رياضي
     * @param {string} expression - التعبير الرياضي
     * @returns {boolean}
     */
    validateMathExpression(expression) {
        try {
            // استخدام math.js للتحقق من صحة التعبير
            if (typeof window.math !== 'undefined') {
                window.math.parse(expression);
                return true;
            }
            
            // Fallback: التحقق الأساسي
            const safeExpression = expression.replace(/[^0-9+\-*/().\s]/g, '');
            if (safeExpression !== expression) return false;
            
            // محاولة تقييم التعبير بشكل آمن
            new Function(`return ${safeExpression}`);
            return true;
        } catch {
            return false;
        }
    },

    /**
     * التحقق من صحة مصفوفة (Matrix)
     * @param {Array} matrix - المصفوفة
     * @returns {object} - {valid: boolean, error: string}
     */
    validateMatrix(matrix) {
        if (!Array.isArray(matrix) || matrix.length === 0) {
            return { valid: false, error: 'المصفوفة يجب أن تكون مصفوفة غير فارغة' };
        }

        const rowLength = matrix[0].length;
        
        for (let i = 0; i < matrix.length; i++) {
            if (!Array.isArray(matrix[i])) {
                return { valid: false, error: `الصف ${i + 1} ليس مصفوفة` };
            }
            
            if (matrix[i].length !== rowLength) {
                return { valid: false, error: 'جميع الصفوف يجب أن تكون بنفس الطول' };
            }
            
            for (let j = 0; j < matrix[i].length; j++) {
                if (typeof matrix[i][j] !== 'number' || isNaN(matrix[i][j])) {
                    return { valid: false, error: `القيمة في الموضع [${i + 1}, ${j + 1}] يجب أن تكون رقمًا` };
                }
            }
        }

        return { valid: true, error: null };
    },

    /**
     * التحقق من نوع الملف
     * @param {File} file - الملف
     * @param {string[]} allowedTypes - الأنواع المسموح بها
     * @returns {boolean}
     */
    validateFileType(file, allowedTypes = ['image/png', 'image/jpeg', 'image/gif']) {
        return file && allowedTypes.includes(file.type);
    },

    /**
     * التحقق من حجم الملف
     * @param {File} file - الملف
     * @param {number} maxSize - الحجم الأقصى بالبايت
     * @returns {boolean}
     */
    validateFileSize(file, maxSize = 5 * 1024 * 1024) {
        return file && file.size <= maxSize;
    },

    /**
     * إضافة رسالة خطأ مخصصة
     * @param {string} ruleName - اسم القاعدة
     * @param {string} message - الرسالة
     */
    addMessage(ruleName, message) {
        this.messages[ruleName] = message;
    },

    /**
     * إضافة قاعدة تحقق مخصصة
     * @param {string} ruleName - اسم القاعدة
     * @param {Function} validator - دالة التحقق
     */
    addRule(ruleName, validator) {
        this.rules[ruleName] = validator;
    }
};

export default validation;
