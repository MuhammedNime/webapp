
// ==================== THEME MODULE ====================
export const theme = {
        apply() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-mode');
                window.MathApp.dom.darkModeToggle.textContent = '🌙';
            } else {
                document.body.classList.remove('dark-mode');
                window.MathApp.dom.darkModeToggle.textContent = '☀️';
            }
        },
        toggle() {
            document.body.classList.toggle('dark-mode');
            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
                window.MathApp.dom.darkModeToggle.textContent = '🌙';
            } else {
                localStorage.setItem('theme', 'light');
                window.MathApp.dom.darkModeToggle.textContent = '☀️';
            }
            window.MathApp.drawing.initCanvas();
        }
    }
    
    // ==================== STAGE MODULE ====================
export const stage = {
        select(stageKey, stageText) {
            window.MathApp.state.currentStage = stageKey;
            document.getElementById('current-stage-text').textContent = stageText;
            localStorage.setItem('ai_stage', stageKey);
            localStorage.setItem('ai_stage_text', stageText);
        },
        load() {
            const savedStage = localStorage.getItem('ai_stage') || 'secondary';
            const savedText = localStorage.getItem('ai_stage_text') || 'ثانوي';
            this.select(savedStage, savedText);
        },
        getContext() {
            const contexts = {
                elementary: "أجب بأسلوب بسيط ومناسب لطفل.",
                preparatory: "أجب بأسلوب مناسب للمرحلة الإعدادية.",
                secondary: "أجب بأسلوب مناسب للمرحلة الثانوية.",
                higher_ed: "أجب بأسلوب أكاديمي وعميق مناسب للجامعة."
            };
            return contexts[window.MathApp.state.currentStage] || contexts.secondary;
        }
    }

    // ==================== FILE MODULE ====================
export const file = { 
         async handleFileUpload(event) {
                    const file = event.target.files[0];
                    if (!file) return;

                    const mimeType = file.type;
                    const reader = new FileReader();

                    // معالجة الصور
                    if (mimeType.startsWith('image/')) {
                        reader.onload = (e) => {
                            window.MathApp.state.selectedImageBase64 = e.target.result.split(',')[1];
                            window.MathApp.state.selectedImageMimeType = mimeType;
                            window.MathApp.state.attachedFileContent = null;
                            window.MathApp.state.attachedFileName = null;
                            
                            window.MathApp.dom.imageAttachedIndicator.style.display = 'flex';
                            window.MathApp.dom.imageAttachedIndicator.innerHTML = '<span>صورة مرفقة (AI)</span><span style="margin-right: 5px;">🖼️</span>';
                            event.target.value = '';
                            window.MathApp.ui.showToast('تم إرفاق الصورة بنجاح. يمكنك الآن إرسال سؤالك.');
                            window.MathApp.ui.closeBottomNav();
                        };
                        reader.readAsDataURL(file);
                    
                    // معالجة ملفات TXT
                    } else if (mimeType === 'text/plain' || file.name.endsWith('.txt')) {
                        reader.onload = (e) => {
                            window.MathApp.state.attachedFileContent = e.target.result;
                            window.MathApp.state.attachedFileName = file.name;
                            window.MathApp.state.selectedImageBase64 = null;
                            window.MathApp.state.selectedImageMimeType = null;

                            window.MathApp.dom.imageAttachedIndicator.style.display = 'flex';
                            window.MathApp.dom.imageAttachedIndicator.innerHTML = `<span>ملف نصي: ${file.name}</span><span style="margin-right: 5px;">📄</span>`;
                            event.target.value = '';
                            window.MathApp.ui.showToast('تم إرفاق الملف النصي بنجاح. سيتم تحليل محتواه مع سؤالك.');
                            window.MathApp.ui.closeBottomNav();
                        };
                        reader.readAsText(file);
                    
                    // معالجة ملفات PDF
                    } else if (mimeType === 'application/pdf' || file.name.endsWith('.pdf')) {
                        try {
                            window.MathApp.ui.showToast('جاري استخراج النص من PDF...', false);
                            
                            const arrayBuffer = await file.arrayBuffer();
                            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                            const totalPages = pdf.numPages;
                            
                            let extractedText = '';
                            let processedPages = 0;
                            
                            for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                                try {
                                    const page = await pdf.getPage(pageNum);
                                    const textContent = await page.getTextContent();
                                    
                                    const pageText = textContent.items
                                        .map(item => item.str)
                                        .join(' ')
                                        .trim();
                                    
                                    if (pageText) {
                                        extractedText += `\n\n=== صفحة ${pageNum} من ${totalPages} ===\n${pageText}`;
                                        processedPages++;
                                    }
                                    
                                    if (pageNum % 5 === 0 || pageNum === totalPages) {
                                        window.MathApp.ui.showToast(`معالجة الصفحة ${pageNum}/${totalPages}...`, false);
                                    }
                                    
                                } catch (pageError) {
                                    console.warn(`فشل في قراءة الصفحة ${pageNum}:`, pageError);
                                    extractedText += `\n\n=== صفحة ${pageNum}: خطأ في القراءة ===\n`;
                                }
                            }
                            
                            if (!extractedText.trim()) {
                                throw new Error('لم يتم العثور على نص قابل للقراءة في ملف PDF. قد يكون الملف عبارة عن صور ممسوحة ضوئياً.');
                            }
                            
                            window.MathApp.state.attachedFileContent = extractedText.trim();
                            window.MathApp.state.attachedFileName = file.name;
                            window.MathApp.state.selectedImageBase64 = null;
                            window.MathApp.state.selectedImageMimeType = null;
                            
                            window.MathApp.dom.imageAttachedIndicator.style.display = 'flex';
                            window.MathApp.dom.imageAttachedIndicator.innerHTML = `
                                <span>PDF: ${file.name} (${processedPages} صفحة)</span>
                                <span style="margin-right: 5px;">📑</span>
                            `;
                            event.target.value = '';
                            
                            const charCount = extractedText.length;
                            const wordCount = extractedText.split(/\s+/).length;
                            window.MathApp.ui.showToast(`✅ تم استخراج النص بنجاح!\n\n📄 الصفحات: ${processedPages}/${totalPages}\n🔤 الأحرف: ${charCount.toLocaleString()}\n📤 الكلمات: ${wordCount.toLocaleString()}\n\nيمكنك الآن طرح سؤالك عن محتوى الملف.`);
                            window.MathApp.ui.closeBottomNav();
                            
                        } catch (error) {
                            console.error('PDF Processing Error:', error);
                            
                            let errorMsg = 'فشل في معالجة ملف PDF.';
                            
                            if (error.message.includes('Password')) {
                                errorMsg = '❌ هذا الملف محمي بكلمة مرور. الرجاء إلغاء الحماية وإعادة المحاولة.';
                            } else if (error.message.includes('صور ممسوحة')) {
                                errorMsg = '⚠️ هذا الملف يحتوي على صور ممسوحة ضوئياً ولا يحتوي على نص قابل للقراءة.\n\nالحل: التقط صورة للصفحة وأرفقها كصورة بدلاً من PDF.';
                            } else if (error.message.includes('Invalid PDF')) {
                                errorMsg = '❌ الملف تالف أو ليس ملف PDF صالح.';
                            } else {
                                errorMsg += '\n\nالتفاصيل: ' + error.message;
                            }
                            
                            window.MathApp.ui.showToast(errorMsg);
                            event.target.value = '';
                            window.MathApp.ui.closeBottomNav();
                        }
                    
                    // رفض الملفات غير المدعومة
                    } else {
                        window.MathApp.ui.showToast(`عذراً، نوع الملف "${file.name}" (${mimeType}) غير مدعوم حالياً.\n\n✅ الملفات المدعومة:\n• صور: JPG, PNG, WEBP\n• نصوص: TXT, PDF\n\n💡 نصيحة: يمكنك تحويل ملفات Word/Excel إلى PDF أولاً.`);
                        event.target.value = '';
                        window.MathApp.ui.closeBottomNav();
                    }
                },
                
                clearAttachment() {
                    window.MathApp.state.selectedImageBase64 = null;
                    window.MathApp.state.selectedImageMimeType = null;
                    window.MathApp.state.attachedFileContent = null;
                    window.MathApp.state.attachedFileName = null;
                    window.MathApp.dom.imageAttachedIndicator.style.display = 'none';
                    
                    if(window.MathApp.dom.imageFileInput) window.MathApp.dom.imageFileInput.value = ''; 
                    if(window.MathApp.dom.fileInputForEquation) window.MathApp.dom.fileInputForEquation.value = '';
                }
     }

    // ==================== EDITOR MODULE ====================
export const editor = {
        saveCursor() {
                    const selection = window.getSelection();
                    if (selection.rangeCount > 0 && window.MathApp.dom.editor.contains(selection.anchorNode)) {
                        window.MathApp.state.currentCursorPosition = selection.getRangeAt(0).cloneRange();
                    }
                },

                restoreCursor(position) {
                    const range = position || window.MathApp.state.currentCursorPosition;
                    if (range) {
                        const selection = window.getSelection();
                        selection.removeAllRanges();
                        selection.addRange(range);
                    }
                    window.MathApp.dom.editor.focus();
                },

                setCursorAfter(node) {
                    const range = document.createRange();
                    range.setStartAfter(node);
                    range.collapse(true);
                    window.MathApp.state.currentCursorPosition = range.cloneRange();
                    this.restoreCursor();
                },

                setCursorToEnd() {
                    const range = document.createRange();
                    range.selectNodeContents(window.MathApp.dom.editor);
                    range.collapse(false);
                    window.MathApp.state.currentCursorPosition = range;
                    this.restoreCursor();
                },

                clear(showConfirm = true) {
                    const doClear = () => {
                        window.MathApp.dom.editor.innerHTML = '';
                        window.MathApp.photo.clearAttachment(false);
                        this.setCursorToEnd();
                    };
                    if (showConfirm) {
                        window.MathApp.ui.showConfirm('هل أنت متأكد من مسح جميع محتويات حقل الإدخال؟', doClear);
                    } else {
                        doClear();
                    }
                },

                getContent() {
                    return window.MathApp.dom.editor.innerHTML.trim();
                },

                convertToText(htmlContent) {
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = htmlContent;
                    const mathElements = tempDiv.querySelectorAll('.math-expression');
                    mathElements.forEach(span => {
                        const latex = span.getAttribute('data-latex');
                        const textNode = document.createTextNode(`$${latex}$`);
                        span.parentNode.replaceChild(textNode, span);
                    });
                    return tempDiv.textContent.trim();
                },

                handleCopy(e) {
                    const selection = window.getSelection();
                    const container = document.createElement('div');
                    
                    for (let i = 0; i < selection.rangeCount; i++) {
                        container.appendChild(selection.getRangeAt(i).cloneContents());
                    }

                    container.querySelectorAll('.math-expression').forEach(span => {
                        const latex = span.getAttribute('data-latex');
                        const tempNode = document.createElement('span');
                        tempNode.textContent = ` $${latex}$ `;
                        span.parentNode.replaceChild(tempNode, span);
                    });

                    e.clipboardData.setData('text/plain', container.textContent);
                    e.preventDefault();
                },

                handlePaste(e) {
                    e.preventDefault();
                    const text = (e.clipboardData || window.clipboardData).getData('text/plain');
                    document.execCommand('insertText', false, text);
                }
    }
     // ==================== EXPORT MODULE (FIXED & IMPLEMENTED) ====================
     export const exportModule = {
                async getChatElementClone() {
                    const original = window.MathApp.dom.chatMessages;
                    const clone = original.cloneNode(true);
                    
                    clone.querySelectorAll('.typing-indicator').forEach(el => el.remove());
                    
                    clone.querySelectorAll('.math-expression').forEach(span => {
                        const latex = span.getAttribute('data-latex');
                        try {
                            katex.render(latex, span, { throwOnError: false, displayMode: false });
                        } catch (e) {
                            span.textContent = `[خطأ في المعادلة: ${latex}]`;
                        }
                    });
                    
                    return clone;
                },
                
                        
    // ==========================================================
    async toPdf() {
        window.MathApp.ui.showToast('جاري إنشاء ملف PDF...');
        try {
            // -- الخطوات المشتركة: توليد الـ PDF في الذاكرة --
            const { jsPDF } = window.jspdf;
            const tempContainer = document.createElement('div');
            tempContainer.style.cssText = `position: fixed; left: -9999px; top: 0; width: 800px; padding: 20px; background: #ffffff; direction: rtl;`;
            document.body.appendChild(tempContainer);
            const clone = await this.getChatElementClone();
            tempContainer.appendChild(clone);
            const canvas = await html2canvas(tempContainer, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
            document.body.removeChild(tempContainer);

            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgProps = pdf.getImageProperties(canvas);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            let heightLeft = pdfHeight;
            let position = 0;
            pdf.addImage(canvas, 'PNG', 0, position, pdfWidth, pdfHeight);
            heightLeft -= pdf.internal.pageSize.getHeight();
            while (heightLeft > 0) {
                position -= pdf.internal.pageSize.getHeight();
                pdf.addPage();
                pdf.addImage(canvas, 'PNG', 0, position, pdfWidth, pdfHeight);
                heightLeft -= pdf.internal.pageSize.getHeight();
            }

            const timestamp = new Date().toISOString().slice(0, 10);
            const fileName = `محادثة_الرياضيات_${timestamp}.pdf`;

            // --- اكتشاف البيئة واختيار طريقة الحفظ ---
            if (window.MathApp.isCapacitor()) {
                // --- منطق Capacitor (تطبيق الموبايل) ---
                const pdfData = btoa(pdf.output('arraybuffer'));
                const { Filesystem, Directory } = Capacitor.Plugins;
                await Filesystem.writeFile({
                    path: fileName,
                    data: pdfData,
                    directory: Directory.Documents,
                });
                window.MathApp.ui.showToast(`✅ تم حفظ الملف في مجلد المستندات.`);
            } else {
                // --- منطق الويب (المتصفح العادي) ---
                pdf.save(fileName);
                window.MathApp.ui.showToast('✅ تم بدء تنزيل ملف PDF!');
            }

        } catch (error) {
            console.error('Export PDF Error (Universal):', error);
            window.MathApp.ui.showToast(`❌ فشل تصدير PDF: ${error.message}`, 'error');
        }
    },

    // ==========================================================
    // ===== دالة تصدير Word (نسخة عالمية للويب و Capacitor) =====
    // ==========================================================

async toWord() {
    window.MathApp.ui.showToast('جاري إنشاء ملف Word...');
    try {
        // --- الخطوات المشتركة: توليد محتوى HTML ---
        
        // 1. نحصل على نسخة نظيفة من المحادثة
        const clone = await this.getChatElementClone();
        
        // 2. نزيل أي عناصر لا نريدها في الملف المصدر (مثل أزرار التحكم)
        clone.querySelectorAll('.message-actions').forEach(el => el.remove());

        // 3. نجهز رأس وتذييل ملف HTML الذي سيفهمه Word
        // هذا هو الجزء الذي كان ناقصاً في الكود السابق
        const header = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>تصدير محادثة</title>
                <style>
                    /* تنسيقات أساسية لبرنامج وورد لجعل المحادثة مقروءة */
                    body { font-family: Arial, sans-serif; direction: rtl; text-align: right; }
                    .message-bubble { 
                        border: 1px solid #dddddd; 
                        padding: 10px; 
                        margin-bottom: 10px; 
                        border-radius: 5px; 
                        max-width: 80%; 
                        word-wrap: break-word; /* لضمان عدم خروج النص الطويل عن الفقاعة */
                    }
                    .incoming { 
                        background-color: #e1f5fe; /* لون أزرق فاتح لرسائل المستخدم */
                        margin-right: auto; 
                        clear: both;
                        float: left;
                    }
                    .outgoing { 
                        background-color: #f1f8e9; /* لون أخضر فاتح لرسائل المساعد */
                        margin-left: auto;
                        clear: both;
                        float: right;
                    }
                    h1, p { text-align: right; } /* محاذاة العناوين لليمين */
                </style>
            </head>
            <body>
                <h1>محادثة مع المستشار الرياضي</h1>
                <p>تاريخ التصدير: ${new Date().toLocaleString('ar-EG')}</p>
                <hr>
        `;

        const footer = '</body></html>';

        // 4. ندمج كل الأجزاء للحصول على المحتوى النهائي
        const sourceHTML = header + clone.innerHTML + footer;
        const timestamp = new Date().toISOString().slice(0, 10);
        const fileName = `محادثة_الرياضيات_${timestamp}.doc`;

        // --- اكتشاف البيئة واختيار طريقة الحفظ ---
        if (window.MathApp.isCapacitor()) {
            // --- منطق Capacitor (تطبيق الموبايل) ---
            const base64Data = btoa(unescape(encodeURIComponent(sourceHTML)));
            const { Filesystem, Directory } = Capacitor.Plugins;
            await Filesystem.writeFile({
                path: fileName,
                data: base64Data,
                directory: Directory.Documents,
            });
            window.MathApp.ui.showToast(`✅ تم حفظ الملف في مجلد المستندات.`);
        } else {
            // --- منطق الويب (المتصفح العادي) ---
            if (typeof saveAs === 'undefined') {
                window.MathApp.ui.showToast('مكتبة الحفظ (FileSaver) غير متوفرة.', 'error');
                return;
            }
            const blob = new Blob([sourceHTML], { type: 'application/msword;charset=utf-8' });
            saveAs(blob, fileName);
            window.MathApp.ui.showToast('✅ تم بدء تنزيل ملف Word!');
        }
    } catch (error) {
        console.error('Export Word Error (Universal):', error);
        window.MathApp.ui.showToast(`❌ فشل تصدير Word: ${error.message}`, 'error');
    }
},
        async toPowerPoint() {
    if (!window.MathApp.state.chatHistory || window.MathApp.state.chatHistory.length === 0) {
        window.MathApp.ui.showToast('لا توجد محادثة لتصديرها.', 'error');
        return;
    }

    window.MathApp.ui.showToast('جاري إنشاء ملف PowerPoint احترافي...', false);

    const chatData = window.MathApp.state.chatHistory;
    const EXPORT_API_URL = 'YOUR_SERVERLESS_PPTX_GENERATOR_ENDPOINT'; 
    
    try {
        const response = await fetch(EXPORT_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                history: chatData,
                title: 'المستشار الرياضي - ' + new Date().toISOString().slice(0, 10)
                // يمكن إضافة إعدادات مثل theme: 'dark-mode'
            })
        });

        if (!response.ok) {
            throw new Error('فشل الخادم في توليد الملف.');
        }

        const blob = await response.blob();
        
        // استخدام مكتبة FileSaver.js لتنزيل الملف
        saveAs(blob, `عرض_رياضي_احترافي_${new Date().toISOString().slice(0, 10)}.pptx`);
        
        window.MathApp.ui.showToast('✅ تم بدء تنزيل ملف PowerPoint!', false);

    } catch (error) {
        console.error('Export PPTX Error:', error);
        window.MathApp.ui.showToast(`❌ فشل التصدير: ${error.message}`, 'error');
    }
},
    
    // ===== دالة المشاركة كصورة (نسخة عالمية للويب و Capacitor) =====
    
    async shareMessageAsImage(buttonElement) {
        window.MathApp.ui.showToast('جاري تحضير الصورة...');
        // -- الخطوات المشتركة: توليد الصورة --
        const messageBubble = buttonElement.closest('.message-bubble');
        if (!messageBubble) return;
        const tempContainer = document.createElement('div');
        // ... (إعدادات الحاوية المؤقتة والشعار) ...
        document.body.appendChild(tempContainer);
        
        try {
            const canvas = await html2canvas(tempContainer, { scale: 2, useCORS: true });

            // --- اكتشاف البيئة واختيار طريقة المشاركة ---
            if (window.MathApp.isCapacitor()) {
                // --- منطق Capacitor (تطبيق الموبايل) ---
                const base64Data = canvas.toDataURL('image/png');
                const { Share } = Capacitor.Plugins;
                await Share.share({ url: base64Data, dialogTitle: 'مشاركة الحل عبر' });
            } else {
                // --- منطق الويب (المتصفح العادي) ---
                canvas.toBlob(async (blob) => {
                    const file = new File([blob], "math-solution.png", { type: "image/png" });
                    const shareData = {
                        files: [file],
                        title: 'حل مسألة رياضية',
                        text: 'انظر إلى حل هذه المسألة!',
                    };
                    if (navigator.share && navigator.canShare(shareData)) {
                        await navigator.share(shareData);
                    } else {
                        // حل بديل للمتصفحات التي لا تدعم المشاركة (مثل الكمبيوتر)
                        window.MathApp.ui.showToast('المشاركة غير مدعومة، سيتم تنزيل الصورة.', false);
                        saveAs(blob, 'حل-المستشار-الرياضي.png');
                    }
                }, 'image/png');
            }
        } catch (error) {
            console.error('Share Image Error (Universal):', error);
            window.MathApp.ui.showToast(`❌ فشل المشاركة: ${error.message}`, 'error');
        } finally {
            document.body.removeChild(tempContainer);
        }
    }
    }
    // ==========================================================

  // ==================== ui ====================
export const ui= {
              
    rateMessage(buttonElement, rating) {
        // تعطيل جميع أزرار التقييم في هذه الرسالة لمنع التقييم المتكرر
        const actionsContainer = buttonElement.parentElement;
        actionsContainer.querySelectorAll('.action-icon-btn').forEach(btn => {
            btn.style.opacity = '0.5';
            btn.style.pointerEvents = 'none';
        });

        // تمييز الزر الذي تم الضغط عليه
        buttonElement.style.background = 'var(--primary-color)';
        buttonElement.style.color = 'white';

        window.MathApp.ui.showToast('شكراً لتقييمك!', false);
        
        // (للمستقبل) هنا يمكنك إرسال بيانات التقييم إلى قاعدة بياناتك
        // على سبيل المثال:
        // const messageBubble = buttonElement.closest('.message-bubble');
        // const messageContent = messageBubble.querySelector('div').innerText;
        // firebase.firestore().collection('feedback').add({
        //     rating: rating,
        //     message: messageContent,
        //     timestamp: new Date()
        // });
    },
    showToast(message, type = '') {
            const toast = document.getElementById('toast-message');
            if (!toast) return;
            toast.textContent = message;
            toast.className = `toast-message ${type === 'error' ? 'error' : ''}`;
            toast.classList.add('show');
            clearTimeout(window.MathApp.toastTimeout);
            window.MathApp.toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
        },
                // دالة مساعدة لإضافة رسالة جديدة إلى واجهة الدردشة
                createMessage(content, type) {
                    const messageElement = document.createElement('div');
                    messageElement.classList.add('message-bubble');
                    messageElement.classList.add(type === 'ai' ? 'outgoing' : 'incoming');
                    
                    // تحويل محتوى النص إلى HTML مع دعم Markdown بسيط
                    const formattedContent = content.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    messageElement.innerHTML = `<p>${formattedContent}</p>`;
                   
                    window.MathApp.dom.chatMessages.appendChild(messageElement);
                    
                    // تطبيق KaTeX على الرسالة الجديدة
                    window.MathApp.ui.renderMathInElement(messageElement);

                    // التمرير للأسفل
                    window.MathApp.dom.chatMessages.scrollTop = window.MathApp.dom.chatMessages.scrollHeight;
                },
                // دالة للتحكم في الأكورديون داخل الشريط الجانبي (NEW)
                
                
                showConfirm(message, callback) {
                    const confirmDiv = document.createElement('div');
                    confirmDiv.style.cssText = `
                        position: fixed;
                        top: 0; left: 0; width: 100%; height: 100%;
                        background: rgba(0,0,0,0.6);
                        z-index: 99999;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        backdrop-filter: blur(3px);
                    `;

                    const dialogContent = document.createElement('div');
                    dialogContent.className = 'modal-content';
                    dialogContent.style.cssText = `
                        max-width: 350px;
                        padding: 20px;
                        text-align: center;
                        animation: none;
                        transform: translate(-50%, -50%);
                        top: 50%;
                        left: 50%;
                    `;
                    dialogContent.innerHTML = `
                        <h3 style="margin-bottom: 15px; color: var(--primary-color);">تأكيد الإجراء</h3>
                        <p style="margin-bottom: 20px; color: var(--text-color); font-weight: 600;">${message}</p>
                        <div style="display: flex; gap: 10px; justify-content: center;">
                            <button id="cancelConfirm" class="btn btn-secondary">إلغاء</button>
                            <button id="okConfirm" class="btn" style="background: var(--delete-bg); color: white;">تأكيد</button>
                        </div>
                    `;

                    confirmDiv.appendChild(dialogContent);
                    document.body.appendChild(confirmDiv);

                    document.getElementById('cancelConfirm').onclick = () => confirmDiv.remove();
                    document.getElementById('okConfirm').onclick = () => {
                        callback();
                        confirmDiv.remove();
                    };
                },

                toggleDropdown(id) {
                    document.getElementById(id).classList.toggle('show');
                },

                toggleBottomNav() {
                    const nav = window.MathApp.dom.bottomNavMenu;
                    if (nav.classList.contains('open')) {
                        nav.classList.remove('open');
                        window.MathApp.dom.plusBtn.textContent = '+';
                    } else {
                        nav.classList.add('open');
                        window.MathApp.dom.plusBtn.textContent = '✖️';
                    }
                },

                closeBottomNav() {
                    window.MathApp.dom.bottomNavMenu.classList.remove('open');
                    window.MathApp.dom.plusBtn.textContent = '+';
                },

                openSidebar() {
                    if (window.MathApp.dom.contactMenu) {
                        window.MathApp.dom.contactMenu.style.display = 'none';
                    }
                    if (window.MathApp.dom.showContactBtn) {
                        window.MathApp.dom.showContactBtn.style.display = 'block';
                    }
                    window.MathApp.dom.sidebarNav.classList.add('open');
                },

                closeSidebar() {
                    window.MathApp.dom.sidebarNav.classList.remove('open');
                },

                showContactMenu() {
                    window.MathApp.dom.showContactBtn.style.display = 'none';
                    window.MathApp.dom.contactMenu.style.display = 'block';
                },

                hideContactMenu() {
                    window.MathApp.dom.contactMenu.style.display = 'none';
                    window.MathApp.dom.showContactBtn.style.display = 'block';
                }
            }
