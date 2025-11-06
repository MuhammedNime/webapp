
// ===== SCIENTIFIC CALCULATOR LOGIC (EXPRESSION-BASED v2.0) =====
export const ScientificCalculator = {
    state: {
        expression: '', // السلسلة النصية التي يتم بناؤها
        memory: 0,
    },
    dom: {},

    init() {
        this.dom.modal = document.getElementById('calculatorModal');
        this.dom.screen = document.getElementById('calcScreen');
        this.dom.history = document.getElementById('calcHistory');
        this.dom.buttons = document.querySelector('.calculator-grid');

        this.dom.buttons.addEventListener('click', (e) => this.handleButtonClick(e));
        document.getElementById('closeCalculatorBtn').addEventListener('click', () => this.close());
    },
    
    open() { this.dom.modal.style.display = 'block'; },
    close() { this.dom.modal.style.display = 'none'; },

    updateDisplay() {
        this.dom.screen.textContent = this.state.expression || '0';
        // لا نحتاج للسجل بنفس الطريقة السابقة، يمكن استخدامه لعرض النتيجة الأخيرة
    },

    handleButtonClick(e) {
        const key = e.target.dataset.key;
        if (!key) return;

        // منع إضافة عملية إذا كان التعبير فارغاً (باستثناء الطرح للإشارة السالبة)
        if (['*', '/', '+', '%', '^'].includes(key) && this.state.expression === '') return;

        switch (key) {
            case '=': this.calculate(); break;
            case 'clear': this.clear(); break;
            case 'backspace': this.backspace(); break; // سنضيف زر الحذف لاحقاً
            case 'm+': this.memoryAdd(); break;
            case 'm-': this.memorySubtract(); break;
            case 'mr': this.appendToExpression(this.state.memory.toString()); break;
            case 'mc': this.memoryClear(); break;
            case 'plot': this.plotFunction(); break;
            case 'toggle-sign': this.toggleSign(); break;
            // الدوال التي تضيف قوساً تلقائياً
            case 'sin':
            case 'cos':
            case 'tan':
            case 'log':
            case 'ln':
            case 'sqrt':
                this.appendToExpression(key + '(');
                break;
            default:
                this.appendToExpression(key);
                break;
        }

        this.updateDisplay();
    },

    appendToExpression(value) {
        this.state.expression += value;
    },

    calculate() {
        if (this.state.expression === '') return;
        try {
            // استبدال الرموز الخاصة بالآلة الحاسبة بما تفهمه مكتبة math.js
            let exprToEvaluate = this.state.expression
                .replace(/π/g, 'pi')
                .replace(/√/g, 'sqrt');
            const result = window.math.evaluate(exprToEvaluate);
            this.dom.history.textContent = `${this.state.expression} =`; // عرض العملية في السجل
            this.state.expression = String(result); // وضع النتيجة في الشاشة الرئيسية
        } catch (e) {
            this.dom.history.textContent = this.state.expression;
            this.state.expression = 'Error';
            console.error("Calculator evaluation error:", e);
        }
    },

    clear() {
        this.state.expression = '';
        this.dom.history.textContent = '';
    },
    
    toggleSign() {
        // منطق ذكي لإضافة إشارة سالبة
        if (this.state.expression.startsWith('-')) {
            this.state.expression = this.state.expression.substring(1);
        } else {
            this.state.expression = '-' + this.state.expression;
        }
    },

    // دوال الذاكرة
    memoryAdd() {
        try {
            this.state.memory += window.math.evaluate(this.state.expression || '0');
            window.MathApp.ui.showToast(`Memory: ${this.state.memory}`);
        } catch {
            window.MathApp.ui.showToast('قيمة غير صالحة للإضافة للذاكرة', 'error');
        }
    },
    memorySubtract() {
         try {
            this.state.memory -= window.math.evaluate(this.state.expression || '0');
            window.MathApp.ui.showToast(`Memory: ${this.state.memory}`);
        } catch {
            window.MathApp.ui.showToast('قيمة غير صالحة للطرح من الذاكرة', 'error');
        }
    },
    memoryClear() {
        this.state.memory = 0;
        window.MathApp.ui.showToast('Memory Cleared');
    },
    
    plotFunction() {
        const expression = this.state.expression;
        if (!expression.includes('x')) {
            window.MathApp.ui.showToast('للرسم، يجب أن تحتوي المعادلة على المتغير "x"', 'error');
            return;
        }
        
        try {
            // ... (باقي كود الرسم يبقى كما هو)
            const labels = Array.from({ length: 21 }, (_, i) => i - 10);
            const data = labels.map(x => window.math.evaluate(expression, { x: x }));             
            const chartConfig = { /* ... */ };
            const chartId = 'chart-' + Math.random().toString(36).substr(2, 9);
            const chartHtml = `<div class="chart-container"><canvas id="${chartId}"></canvas></div>`;
            const plotMessage = `<h3>📊 رسم الدالة</h3><p>تم رسم <strong>$y = ${expression}$</strong>.</p>${chartHtml}`;
            window.MathApp.chat.displayMessage(plotMessage, 'outgoing');
            window.MathApp.state.chatHistory.push({ role: 'model', parts: [{ text: plotMessage }] });
            setTimeout(() => window.MathApp.chart.render(chartId, chartConfig), 100);
            this.close();
        } catch (e) {
            window.MathApp.ui.showToast(`خطأ في صيغة الدالة: ${e.message}`, 'error');
        }
    }
};