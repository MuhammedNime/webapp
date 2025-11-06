import { localSolver } from '../features/localSolver.js';

export const chat = {
    send(dataToSend = null) {
        let userText; // النص الذي سيعرض للمستخدم
        let dataForSolver; // البيانات التي سترسل للمحلل
        let isStructured = (dataToSend && dataToSend.type === 'structured_problem');
        const isImageAttached = !!window.MathApp.state.selectedImageBase64;
        
        if (isStructured) {
            // إذا كانت البيانات منظمة، جهزها للمحلل
            dataForSolver = dataToSend;
            // وقم بتنسيقها للعرض في الواجهة
            if (dataToSend.tool === 'geometry_solver') {
                userText = window.MathApp.GeometryWorkspace.formatProblemToHTML(dataToSend);
            } else if (dataToSend.tool === 'matrix_solver') {
                userText = window.MathApp.MatrixWorkspace.formatProblemToHTML(dataToSend);
            }
            else if (dataToSend.tool === 'calculus_solver') { 
                userText = window.MathApp.CalculusWorkspace.formatProblemToHTML(dataToSend);
            }
            else if (dataToSend.tool === 'advenced_calculus_solver') { 
                userText = window.MathApp.CalculusWorkspace.formatProblemToHTML(dataToSend);
            }
            else {
                userText = "سؤال من أداة غير معروفة."; // حالة احتياطية
            }
        } else {
            // إذا كان مجرد نص
            userText = window.MathApp.editor.getContent();
            dataForSolver = userText;
        }

        if (!userText && !isImageAttached) {
            window.MathApp.ui.showToast("لا يوجد شيء لإرساله.");
            return;
        }

        this.displayMessage(userText, 'incoming', false, isImageAttached ? { src: `data:${window.MathApp.state.selectedImageMimeType};base64,${window.MathApp.state.selectedImageBase64}` } : null);
        window.MathApp.state.chatHistory.push({ role: 'user', parts: [{ text: userText }] });
        window.MathApp.editor.clear(false);
        window.MathApp.file.clearAttachment();

        const localSolution = localSolver.solve(dataForSolver);
        
        if (localSolution) {
            setTimeout(() => {
                this.displayMessage(localSolution, 'outgoing');
                window.MathApp.state.chatHistory.push({ role: 'model', parts: [{ text: localSolution }] });
            }, 300);
        } else {
            // ✨✨✨ هنا الإصلاح الرئيسي ✨✨✨
            // إذا لم يجد المحلل المحلي حلاً، نرسل userText الذي قمنا بتنسيقه مسبقاً إلى Gemini
            if (!navigator.onLine) {
                this.displayMessage('<h3>⚠️ أنت غير متصل</h3><p>حل هذه المسألة يتطلب اتصالاً بالذكاء الاصطناعي.</p>', 'outgoing');
            } else {
                // نستخدم userText لأنه يحتوي على السؤال المنسق بصيغة HTML
                const promptForGemini = `حل المسألة الرياضية التالية بالتفصيل: ${userText}`;
                this.sendToGemini(promptForGemini, isImageAttached);
            }
        }
    },

    sendToGemini(textPrompt, isImageAttached = false) {
        const typingBubble = this.displayMessage('... المستشار يكتب', 'outgoing', true);
        const lastMessageIndex = window.MathApp.state.chatHistory.length - 1;
        const lastMessage = window.MathApp.state.chatHistory[lastMessageIndex];
        
        lastMessage.parts = [];
        if(isImageAttached) {
            lastMessage.parts.push({ inlineData: { data: window.MathApp.state.selectedImageBase64, mimeType: window.MathApp.state.selectedImageMimeType } });
        }
        lastMessage.parts.push({ text: textPrompt });
        
        this.callAI(typingBubble);
    },

    async callAI(typingBubble) {
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${window.MathApp.config.model}:generateContent?key=${window.MathApp.config.API_KEY}`;
        const historyForAPI = window.MathApp.state.chatHistory.slice(-10);
        
        try {
            const requestBody = {
                contents: historyForAPI,
                systemInstruction: { parts: [{ text: window.MathApp.config.systemPrompt }] },
                generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
            };

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();
            const aiResponseText = data.candidates[0]?.content?.parts[0]?.text || "عذراً، لم أتمكن من الحصول على إجابة.";

            typingBubble.remove();
            this.displayMessage(aiResponseText, 'outgoing');
            window.MathApp.state.chatHistory.push({ role: "model", parts: [{ text: aiResponseText }] });
        } catch (error) {
            console.error('Gemini API Error:', error);
            typingBubble.remove();
            this.displayMessage(`حدث خطأ أثناء الاتصال بالخادم: ${error.message}`, 'outgoing');
        }
        this.scrollToBottom();
    },
    
    // ... باقي دوال الملف (displayMessage, processForDisplay, etc.) تبقى كما هي ...
    displayMessage(rawContent, type, isTypingIndicator = false, imageData = null) {
            const bubble = document.createElement('div');
            bubble.className = `message-bubble ${type}`;
            
            if (isTypingIndicator) {
                bubble.innerHTML = `<span class="typing-indicator">${rawContent}</span>`;
            } else {
                if (imageData) {
                    const img = document.createElement('img');
                    img.src = imageData.src;
                    bubble.appendChild(img);
                }
                const contentDiv = document.createElement('div');
                contentDiv.innerHTML = this.processForDisplay(rawContent);
                bubble.appendChild(contentDiv);

                if (type === 'outgoing') {
                    const actionsDiv = document.createElement('div');
                    actionsDiv.className = 'message-actions';
                    actionsDiv.innerHTML = `
                        <button class="action-icon-btn share-btn" title="مشاركة كصورة">🔗</button>
                        <button class="action-icon-btn rate-good-btn" title="إجابة جيدة">👍</button>
                        <button class="action-icon-btn rate-bad-btn" title="إجابة سيئة">👎</button>
                    `;
                    bubble.appendChild(actionsDiv);
                }
            }
            window.MathApp.dom.chatMessages.appendChild(bubble);
            this.scrollToBottom();
            return bubble;
        },
        processForDisplay(rawText) {
            let html = rawText.trim();

    // معالجة رموز Chart.js
    html = html.replace(/```chart\s*([\s\S]*?)```/g, (match, jsonContent) => {
        try {
            const chartConfig = JSON.parse(jsonContent.trim());
            const chartId = 'chart-' + Math.random().toString(36).substr(2, 9);
            
            setTimeout(() => {
                window.MathApp.chart.render(chartId, chartConfig);
            }, 100);
            
            return `<div class="chart-container" style="margin: 10px 0;"><canvas id="${chartId}"></canvas></div>`;
        } catch (e) {
            console.error('Chart.js parsing error:', e);
            return `<div style="color: var(--delete-bg); padding: 10px; border: 1px solid var(--delete-bg); border-radius: 5px; margin: 10px 0;">خطأ في تحليل بيانات الرسم البياني</div>`;
        }
    });

    // معالجة المعادلات الكتلية $$...$$
    html = html.replace(/\$\$(.*?)\$\$/gs, (match, p1) => {
        // ننشئ حاوية div جديدة مع كلاس خاص للتحكم بها
        return `<div class="katex-block-container">
            <span class="math-expression" data-latex="${p1.trim()}" 
            onclick="window.MathApp.math.editExisting(this)"></span>
        </div>`;
    });

    // معالجة المعادلات المضمنة $...$
    html = html.replace(/\$(.*?)\$/g, (match, p1) => {
        return `<span class="math-expression" data-latex="${p1.trim()}" 
            style="margin: 0 2px; display: inline-block;" 
            onclick="window.MathApp.math.editExisting(this)"></span>`;
    });
    
    // رسم KaTeX بعد إنشاء كل العناصر
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    tempDiv.querySelectorAll('.math-expression').forEach(span => {
        const latex = span.getAttribute('data-latex');
        try {
            katex.render(latex, span, {
                throwOnError: false,
                displayMode: span.parentElement.tagName === 'DIV' // العرض ككتلة إذا كانت داخل div
            });
        } catch (e) {
            console.error("KaTeX Error:", e);
            span.textContent = `[خطأ في المعادلة: ${latex}]`;
        }
    });
    
    // إزالة وسوم <p> الفارغة التي قد تنتج عن التنظيف
    tempDiv.querySelectorAll('p:empty').forEach(p => p.remove());

    return tempDiv.innerHTML;
},
        
        scrollToBottom() {
            window.MathApp.dom.chatMessages.scrollTop = window.MathApp.dom.chatMessages.scrollHeight;
        },
        startNew() {
            window.MathApp.ui.showConfirm('هل أنت متأكد من بدء محادثة جديدة؟ سيتم حذف السجل الحالي (دون التأثير على المحفوظات).', () => {
                        window.MathApp.state.chatHistory = window.MathApp.state.chatHistory.slice(0, 2);
                        window.MathApp.state.currentChatId = null;
                        window.MathApp.dom.chatMessages.innerHTML = '';
                        window.MathApp.editor.clear(false);
                        window.MathApp.displayWelcomeMessage();
                    });
        },
};