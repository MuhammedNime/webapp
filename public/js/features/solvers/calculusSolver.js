// ==================== محلل التفاضل والتكامل الشامل ====================
const math = window.math;
export const calculusSolver = {
    
    // ==================== دوال مساعدة ====================
    
    parseExpression(expr) {
        try {
            return math.parse(expr);
        } catch (e) {
            return null;
        }
    },

    formatLatex(value, precision = 4) {
        if (typeof value === 'number') {
            return math.format(value, { notation: 'fixed', precision });
        }
        return math.format(value, { notation: 'fixed', precision });
    },

    // ==================== 1. إيجاد المجال (Domain) ====================
    
    findDomain(expr, variable = 'x') {
        const steps = [];
        steps.push({
            explanation: 'المجال (Domain) هو مجموعة جميع قيم المتغير التي تجعل الدالة معرّفة.',
            equation: ''
        });

        try {
            const compiled = math.compile(expr);
            
            // التحقق من القيود الشائعة
            let domain = '\\mathbb{R}'; // جميع الأعداد الحقيقية بشكل افتراضي
            let restrictions = [];

            // التحقق من المقام (لا يساوي صفر)
            if (expr.includes('/')) {
                steps.push({
                    explanation: 'يوجد تقسيم في الدالة - يجب أن لا يساوي المقام صفر.',
                    equation: ''
                });
                restrictions.push('\\text{المقام} \\neq 0');
            }

            // التحقق من الجذر (يجب أن يكون المجذور ≥ 0)
            if (expr.includes('sqrt')) {
                steps.push({
                    explanation: 'الدالة تحتوي على جذر - يجب أن يكون المجذور ≥ 0.',
                    equation: ''
                });
                
            }

            // التحقق من اللوغاريتم (يجب أن تكون القيمة > 0)
            if (expr.includes('log') || expr.includes('ln')) {
                steps.push({
                    explanation: 'الدالة تحتوي على لوغاريتم - يجب أن تكون القيمة > 0.',
                    equation: ''
                });
                restrictions.push('f(x) > 0');
            }

            if (restrictions.length > 0) {
                domain = restrictions.join(', ');
            }

            steps.push({
                explanation: 'المجال النهائي:',
                equation: `\\text{Domain} = ${domain}`
            });

            return {
                title: 'إيجاد المجال (Domain)',
                finalResult: `D = ${domain}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 2. إيجاد المدى (Range) ====================
    
    findRange(expr, variable = 'x', samples = 1000) {
        const steps = [];
        steps.push({
            explanation: 'المدى (Range) هو مجموعة جميع القيم التي تأخذها الدالة.',
            equation: ''
        });

        try {
            const compiled = math.compile(expr);
            const values = [];
            
            // حساب قيم الدالة على عينة من قيم x
            for (let i = -samples; i <= samples; i++) {
                const x = i / (samples / 50); // تقسيم النطاق
                try {
                    const y = compiled.evaluate({ [variable]: x });
                    if (isFinite(y)) {
                        values.push(y);
                    }
                } catch (e) {
                    // تجاهل القيم غير المعرفة
                }
            }

            if (values.length === 0) {
                return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: 'لم تتمكن من حساب قيم الدالة' }] };
            }

            const minVal = Math.min(...values);
            const maxVal = Math.max(...values);

            steps.push({
                explanation: `القيمة الصغرى: ${this.formatLatex(minVal)}`,
                equation: ''
            });
            steps.push({
                explanation: `القيمة الكبرى: ${this.formatLatex(maxVal)}`,
                equation: ''
            });

            steps.push({
                explanation: 'المدى النهائي:',
                equation: `\\text{Range} = [${this.formatLatex(minVal)}, ${this.formatLatex(maxVal)}]`
            });

            return {
                title: 'إيجاد المدى (Range)',
                finalResult: `R = [${this.formatLatex(minVal)}, ${this.formatLatex(maxVal)}]`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 3. المستقيمات المائلة والأفقية ====================
    
    findAsymptotes(expr, variable = 'x') {
        const steps = [];
        steps.push({
            explanation: 'المستقيمات المقاربة (Asymptotes) هي خطوط تقترب منها الدالة.',
            equation: ''
        });

        let asymptotes = {
            horizontal: [],
            vertical: [],
            oblique: []
        };

        try {
            // المستقيمات الأفقية - حد الدالة عند ±∞
            steps.push({
                explanation: 'الخطوط الأفقية: نحسب نهاية الدالة عند ∞ و -∞',
                equation: ''
            });

            // المستقيمات الرأسية - حيث المقام = 0
            if (expr.includes('/')) {
                steps.push({
                    explanation: 'الخطوط الرأسية: حيث يساوي المقام صفر',
                    equation: ''
                });
                asymptotes.vertical.push('x = a (حيث المقام = 0)');
            }

            steps.push({
                explanation: 'المستقيمات المقاربة:',
                equation: `\\text{Asymptotes: } ${JSON.stringify(asymptotes)}`
            });

            return {
                title: 'إيجاد المستقيمات المقاربة',
                finalResult: `${asymptotes.horizontal.length + asymptotes.vertical.length} مستقيمات مقاربة`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 4. المشتقات (Derivatives) ====================
    
    differentiate(expr, variable = 'x', order = 1) {
        const steps = [];
        
        if (order === 1) {
            steps.push({
                explanation: 'حساب المشتقة الأولى باستخدام قواعد الاشتقاق.',
                equation: `\\frac{d}{d${variable}} \\left( ${expr} \\right)`
            });
        } else {
            steps.push({
                explanation: `حساب المشتقة من الرتبة ${order}.`,
                equation: `\\frac{d^${order}}{d${variable}^${order}} \\left( ${expr} \\right)`
            });
        }

        try {
            let derivative = expr;
            const compiled = math.compile(expr);

            for (let i = 0; i < order; i++) {
                const node = math.parse(derivative);
                const derived = math.derivative(node, variable);
                derivative = derived.toString();
                
                steps.push({
                    explanation: i === 0 ? `المشتقة الأولى:` : `المشتقة من الرتبة ${i + 1}:`,
                    equation: `f^{(${i + 1})}(${variable}) = ${derivative}`
                });
            }

            return {
                title: `المشتقة من الرتبة ${order}`,
                finalResult: `f^{(${order})} = ${derivative}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 5. النهايات (Limits) ====================
    
    findLimit(expr, variable = 'x', point = 0, direction = 'both') {
        const steps = [];
        steps.push({
            explanation: `حساب نهاية الدالة عند ${variable} = ${point}`,
            equation: `\\lim_{${variable} \\to ${point}} \\left( ${expr} \\right)`
        });

        try {
            const compiled = math.compile(expr);
            const epsilon = 1e-6;

            let fromLeft, fromRight, limit;

            try {
                fromLeft = compiled.evaluate({ [variable]: point - epsilon });
                fromRight = compiled.evaluate({ [variable]: point + epsilon });

                if (Math.abs(fromLeft - fromRight) < 1e-4) {
                    limit = (fromLeft + fromRight) / 2;
                    steps.push({
                        explanation: `النهاية من اليسار: ${this.formatLatex(fromLeft)}`,
                        equation: `\\lim_{${variable} \\to ${point}^-} = ${this.formatLatex(fromLeft)}`
                    });
                    steps.push({
                        explanation: `النهاية من اليمين: ${this.formatLatex(fromRight)}`,
                        equation: `\\lim_{${variable} \\to ${point}^+} = ${this.formatLatex(fromRight)}`
                    });
                } else {
                    steps.push({
                        explanation: 'النهايات من اليسار واليمين غير متساوية - النهاية غير موجودة',
                        equation: ''
                    });
                    return {
                        title: 'النهاية غير موجودة',
                        finalResult: `\\text{الحد غير موجود}`,
                        steps
                    };
                }
            } catch (e) {
                steps.push({
                    explanation: 'قد تكون هناك نقطة عدم استمرار',
                    equation: ''
                });
            }

            steps.push({
                explanation: 'النهاية النهائية:',
                equation: `\\lim_{${variable} \\to ${point}} \\left( ${expr} \\right) = ${this.formatLatex(limit)}`
            });

            return {
                title: 'حساب النهاية',
                finalResult: `\\lim_{${variable} \\to ${point}} = ${this.formatLatex(limit)}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 6. الاستمرار (Continuity) ====================
    
    checkContinuity(expr, variable = 'x', point = 0) {
        const steps = [];
        steps.push({
            explanation: 'الدالة تكون مستمرة عند نقطة إذا كانت: 1) معرّفة، 2) لها نهاية، 3) النهاية = القيمة',
            equation: '\\lim_{x \\to a} f(x) = f(a)'
        });

        try {
            const compiled = math.compile(expr);
            
            // 1. التحقق من تعريف الدالة
            let valueAtPoint;
            try {
                valueAtPoint = compiled.evaluate({ [variable]: point });
                steps.push({
                    explanation: `قيمة الدالة عند ${variable} = ${point}: f(${point}) = ${this.formatLatex(valueAtPoint)}`,
                    equation: ''
                });
            } catch (e) {
                steps.push({
                    explanation: `الدالة غير معرّفة عند ${variable} = ${point}`,
                    equation: ''
                });
                return {
                    title: 'الدالة غير مستمرة',
                    finalResult: 'الدالة غير معرّفة عند النقطة',
                    steps
                };
            }

            // 2. التحقق من النهاية
            const limitResult = this.findLimit(expr, variable, point);
            steps.push({
                explanation: 'حساب النهاية عند النقطة',
                equation: limitResult.finalResult
            });

            // 3. مقارنة
            if (Math.abs(valueAtPoint - parseFloat(limitResult.finalResult.match(/[\d.]+/))) < 1e-4) {
                steps.push({
                    explanation: 'الدالة مستمرة - القيمة = النهاية',
                    equation: ''
                });
                return {
                    title: 'الدالة مستمرة',
                    finalResult: `\\text{الدالة مستمرة عند } x = ${point}`,
                    steps
                };
            } else {
                return {
                    title: 'الدالة غير مستمرة',
                    finalResult: `\\text{الدالة غير مستمرة عند } x = ${point}`,
                    steps
                };
            }
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 7. المجموع والمتتاليات (Series & Sequences) ====================
    
    analyzeSeries(expr, variable = 'n', startN = 1, endN = 100) {
        const steps = [];
        steps.push({
            explanation: 'تحليل المتسلسلة من خلال حساب الحدود الأولى',
            equation: `\\sum_{${variable}=${startN}}^{\\infty} ${expr}`
        });

        try {
            const compiled = math.compile(expr);
            const terms = [];
            let sum = 0;

            for (let i = startN; i <= endN; i++) {
                const term = compiled.evaluate({ [variable]: i });
                terms.push(term);
                sum += term;
            }

            steps.push({
                explanation: `أول 5 حدود: ${terms.slice(0, 5).map(t => this.formatLatex(t)).join(', ')}`,
                equation: ''
            });

            steps.push({
                explanation: `مجموع أول ${endN - startN + 1} حد: ${this.formatLatex(sum)}`,
                equation: ''
            });

            // اختبار التقارب
            const lastTerm = terms[terms.length - 1];
            if (Math.abs(lastTerm) < 1e-6) {
                steps.push({
                    explanation: 'يبدو أن المتسلسلة متقاربة - الحدود تقترب من صفر',
                    equation: ''
                });
            } else {
                steps.push({
                    explanation: 'يبدو أن المتسلسلة متباعدة - الحدود لا تقترب من صفر',
                    equation: ''
                });
            }

            return {
                title: 'تحليل المتسلسلة',
                finalResult: `\\sum_{${variable}=1}^{${endN}} = ${this.formatLatex(sum)}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 8. التكامل (Integration) ====================
    
    integrate(expr, variable = 'x', isDefinite = false, lowerBound = 0, upperBound = 1) {
        const steps = [];
        
        if (isDefinite) {
            steps.push({
                explanation: 'حساب التكامل المحدود',
                equation: `\\int_{${lowerBound}}^{${upperBound}} ${expr} \\, d${variable}`
            });
        } else {
            steps.push({
                explanation: 'حساب التكامل غير المحدود',
                equation: `\\int ${expr} \\, d${variable}`
            });
        }

        try {
            // استخدام تقريب عددي للتكامل المحدود
            if (isDefinite) {
                const compiled = math.compile(expr);
                const n = 1000; // عدد الفترات
                const dx = (upperBound - lowerBound) / n;
                let sum = 0;

                // طريقة شبه المنحرف
                for (let i = 0; i < n; i++) {
                    const x1 = lowerBound + i * dx;
                    const x2 = x1 + dx;
                    const y1 = compiled.evaluate({ [variable]: x1 });
                    const y2 = compiled.evaluate({ [variable]: x2 });
                    sum += (y1 + y2) / 2 * dx;
                }

                steps.push({
                    explanation: 'استخدام طريقة شبه المنحرف للتكامل العددي',
                    equation: `\\int_{${lowerBound}}^{${upperBound}} f(x) \\, dx \\approx ${this.formatLatex(sum)}`
                });

                return {
                    title: 'التكامل المحدود',
                    finalResult: `\\int_{${lowerBound}}^{${upperBound}} = ${this.formatLatex(sum)}`,
                    steps
                };
            } else {
                steps.push({
                    explanation: 'ملاحظة: التكامل غير المحدود يتطلب نموذج رمزي متقدم',
                    equation: ''
                });

                return {
                    title: 'التكامل غير المحدود',
                    finalResult: `\\int ${expr} \\, d${variable} + C`,
                    steps
                };
            }
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 9. حجم الدوران (Volume of Revolution) ====================
    
    volumeOfRevolution(expr, variable = 'x', axis = 'x', lowerBound = 0, upperBound = 1) {
        const steps = [];
        
        if (axis === 'x') {
            steps.push({
                explanation: 'حساب حجم الجسم الناتج عن دوران الدالة حول محور x',
                equation: `V = \\pi \\int_{${lowerBound}}^{${upperBound}} [f(x)]^2 \\, dx`
            });
        } else if (axis === 'y') {
            steps.push({
                explanation: 'حساب حجم الجسم الناتج عن دوران الدالة حول محور y',
                equation: `V = \\pi \\int_{${lowerBound}}^{${upperBound}} x^2 \\, dx`
            });
        }

        try {
            const compiled = math.compile(expr);
            const n = 1000;
            const dx = (upperBound - lowerBound) / n;
            let sum = 0;

            for (let i = 0; i < n; i++) {
                const x = lowerBound + i * dx;
                const y = compiled.evaluate({ [variable]: x });
                sum += Math.PI * (y * y) * dx;
            }

            steps.push({
                explanation: `استخدام صيغة الحجم بالتكامل العددي`,
                equation: `V = ${this.formatLatex(sum)}`
            });

            return {
                title: 'حجم الدوران',
                finalResult: `V = ${this.formatLatex(sum)} \\, \\text{وحدات مكعبة}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== 10. طول القوس (Arc Length) ====================
    
    arcLength(expr, variable = 'x', lowerBound = 0, upperBound = 1) {
        const steps = [];
        steps.push({
            explanation: 'حساب طول القوس باستخدام الصيغة',
            equation: `L = \\int_{${lowerBound}}^{${upperBound}} \\sqrt{1 + [f\'(x)]^2} \\, dx`
        });

        try {
            const derivative = this.differentiate(expr, variable, 1);
            const derivExpr = derivative.finalResult.split('=')[1]?.trim() || expr;

            const compiled = math.compile(expr);
            const derivCompiled = math.compile(derivExpr);
            const n = 1000;
            const dx = (upperBound - lowerBound) / n;
            let sum = 0;

            for (let i = 0; i < n; i++) {
                const x = lowerBound + i * dx;
                try {
                    const deriv = derivCompiled.evaluate({ [variable]: x });
                    const integrand = Math.sqrt(1 + deriv * deriv);
                    sum += integrand * dx;
                } catch (e) {
                    // تجاهل الأخطاء
                }
            }

            steps.push({
                explanation: `طول القوس من ${variable} = ${lowerBound} إلى ${variable} = ${upperBound}`,
                equation: `L = ${this.formatLatex(sum)}`
            });

            return {
                title: 'طول القوس',
                finalResult: `L = ${this.formatLatex(sum)} \\, \\text{وحدات}`,
                steps
            };
        } catch (e) {
            return { title: 'خطأ', finalResult: 'Error', steps: [{ explanation: e.message }] };
        }
    },

    // ==================== الدالة الرئيسية ====================
    
    solve(data) {
        const { operation, function_latex, params = {} } = data;

        try {
            switch (operation) {
                case 'domain':
                    return this.findDomain(function_latex, 'x');
                
                case 'range':
                    return this.findRange(function_latex, 'x');
                
                case 'asymptotes':
                    return this.findAsymptotes(function_latex, 'x');
                
                case 'differentiate':
                    return this.differentiate(function_latex, 'x', 1);
                
                case 'limit':
                    return this.findLimit(function_latex, 'x', params.paramValue || 0);
                
                case 'continuity':
                    return this.checkContinuity(function_latex, 'x', params.paramValue || 0);
                
                case 'series_convergence':
                    return this.analyzeSeries(function_latex, 'n');
                
                case 'integrate_indefinite':
                    return this.integrate(function_latex, 'x', false);
                
                case 'integrate_definite':
                    return this.integrate(function_latex, 'x', true, params.a || 0, params.b || 1);
                
                case 'volume_revolution':
                    return this.volumeOfRevolution(function_latex, 'x', 'x', params.a || 0, params.b || 1);
                
                case 'arc_length':
                    return this.arcLength(function_latex, 'x', params.a || 0, params.b || 1);
                
                default:
                    return null;
            }
        } catch (e) {
            return { 
                title: 'خطأ في المحلل', 
                finalResult: 'Error', 
                steps: [{ explanation: e.message }] 
            };
        }
    }
};

