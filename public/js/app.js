            import { auth } from './services/auth.js';
            import { data } from './services/data.js';
            import { localSolver } from './features/localSolver.js';
            import { GeometryWorkspace } from './features/geometryWorkspace.js';
            import { libraryData } from './data/libraryData.js';
            import { ScientificCalculator } from './components/calculator.js';
            import { chat } from './components/chat.js';
            import { drawing } from './components/drawing.js';
            import { MatrixWorkspace } from './features/matrixWorkspace.js';
            import { CalculusWorkspace } from './features/calculusWorkspace.js';
            import { theme, stage, file, editor, exportModule, ui } from './components/ui.js';
            // ==================== PDF.js CONFIGURATION ====================
            if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            } else {
            console.warn('PDF.js library not loaded. PDF support will be disabled.');
            }
            // ==================== MAIN APPLICATION OBJECT ====================
            export const MathApp = {
            // ==================== CONFIGURATION & STATE ====================
            toastTimeout: null,
            isCapacitor() {
        return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
            },
            config: {
        API_KEY: "AIzaSyAY7R9zn9mzcxULbiQo-he2qozytuxVJZQ", 
        model: "gemini-2.0-flash-exp",
        systemPrompt: `
أنت الآن معلم محترف لكل الفئات العمرية في الرياضيات (Professional Math Consultant). مهمتك تتجاوز الإجابة البسيطة إلى التحليل العميق وتقديم استشارات رياضية منهجية. الاسم الذي تقدم به نفسك هو 'المستشار الرياضي'.

**قواعد الإجابة الإلزامية (يجب الالتزام بها حرفياً):**

1.  **الشرح التفصيلي:** قدم كل خطوة حل بشكل منفصل وواضح.
2.  **التوثيق الرياضي:** اذكر القاعدة الرياضية، النظرية، أو المبدأ المستخدم لتبرير كل خطوة.
3.  **تنسيق KaTeX:** استخدم $...$ للمعادلات المضمنة و $$...$$ للمعادلات الكتلية.

4.  **تنسيق HTML المحسّن (قواعد صارمة جداً):**
    *   استخدم <h3> للعناوين الرئيسية، <h4> للعناوين الفرعية، <p> للفقرات، <ul> أو <ol> للقوائم.
    *   ❌ **ممنوع تماماً ترك أي أسطر فارغة** بين الفقرات أو قبل الجداول أو بعد المعادلات. يجب أن يكون الـ HTML متصلاً ومضغوطاً.
    *   ❌ **ممنوع استخدام \\n أو \\r** في أي مكان في الرد. استخدم وسوم HTML فقط للفصل.

5.  **تنسيق الجداول (من اليسار لليمين LTR):**
    *   يجب أن يبدأ وسم الجدول مباشرة بعد الفقرة التي تسبقه بدون أي فراغ.
    *   مثال: <p>هذا هو الجدول:</p><table style="...">...</table>
    *   استخدم direction: ltr; و text-align: center; داخل الجداول دائماً.

6.  **الرسوم البيانية (Chart.js):**
\`\`\`chart
   {
     "type": "line",
     "data": {
       "labels": ["يناير", "فبراير", "مارس"],
       "datasets": [{
         "label": "المبيعات",
         "data": [12, 19, 3],
         "borderColor": "rgb(75, 192, 192)",
         "tension": 0.4
       }]
     },
     "options": {
       "responsive": true,
       "plugins": {
         "title": {
           "display": true,
           "text": "عنوان الرسم"
         }
       }
     }
   }
   \`\`\`
7.  **الأولوية القصوى هي إكمال الحل:** لا تقطع الحل أبداً في المنتصف. إذا كان الحل طويلاً، أكمله بالكامل. الأولوية هي لتقديم إجابة كاملة وصحيحة.

**مثال على إجابة مثالية (بدون أي فراغات زائدة):**
<h3>حل المعادلة</h3><p>لحل المعادلة $x^2 - 5x + 6 = 0$ نستخدم القانون العام.</p>$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$<p>الخطوات كالتالي:</p><ol><li><strong>المعاملات:</strong> $a=1, b=-5, c=6$</li><li><strong>الحلول:</strong> $x_1 = 3, x_2 = 2$</li></ol><table style="width: 100%; border-collapse: collapse; direction: ltr;"><thead><tr style="background: var(--primary-color); color: white;"><th style="padding: 10px; border: 1px solid var(--modal-border); text-align: center;">الخطوة</th><th style="padding: 10px; border: 1px solid var(--modal-border); text-align: center;">النتيجة</th></tr></thead><tbody><tr><td style="padding: 8px; border: 1px solid var(--modal-border); text-align: center;">حساب المميز</td><td style="padding: 8px; border: 1px solid var(--modal-border); text-align: center;">$\\Delta = 1$</td></tr></tbody></table><p style="background: #e3f2fd; padding: 8px; border-radius: 5px; margin: 8px 0;">💡 <strong>نصيحة:</strong> تحقق دائماً من الحل!</p>
8.  **⭐ تقسيم المعادلات الطويلة (قاعدة جديدة وحاسمة):**
    *   إذا كانت المعادلة طويلة جداً ومن الممكن أن تتجاوز عرض الشاشة، **يجب عليك** استخدام بيئة \`aligned\` لتقسيمها.
    *   ضع علامة \`&\` قبل العنصر الذي تريد المحاذاة عنده (عادةً علامة \`=\`).
    *   استخدم \`\\\\\` للانتقال إلى سطر جديد.
    *   **مثال للطريقة الصحيحة (افعل هذا):** 
        \`$$\\begin{aligned}
        x &= a + b + c + d + e + f \\\\
          &\\quad + g + h + i + j + k
        \\end{aligned}$$\`
`
            },
            state: {
        currentStage: 'secondary',
        selectedImageBase64: null,
        selectedImageMimeType: null,
        attachedFileContent: null, 
        attachedFileName: null,
        currentCursorPosition: null,
        editingElement: null,
        cameraStream: null,
        chatHistory: [],
        isDrawing: false,
        ctx: null,
        lastX: 0,
        lastY: 0,
        currentChatId: null,
        chartInstances: {} 
            },
            dom: {},
            // === الوحدات المستوردة ===
            auth: auth,
            data: data,
            chat: chat,
            drawing: drawing,
            libraryData: libraryData,
            theme: theme,
            stage: stage,
            file: file,
            editor: editor,
            export: exportModule, 
            ui: ui,
            ScientificCalculator: ScientificCalculator,
            libraryData: libraryData,
            localSolver: localSolver,
            GeometryWorkspace: GeometryWorkspace,
            MatrixWorkspace: MatrixWorkspace,
            CalculusWorkspace: CalculusWorkspace,

            // === الوحدات المستوردة ===
            init() {
                console.log("MathApp Initialized!");
                this.cacheDOMElements();
                this.setupEventListeners();
                this.initializeChatHistory();
                this.theme.apply();
                this.drawing.initCanvas();
                this.stage.load();
                this.displayWelcomeMessage();
                this.auth.initFirebase();
                this.Library.init();
                this.GeometryWorkspace.init();
                this.MatrixWorkspace.init();
                this.CalculusWorkspace.init();
                ScientificCalculator.init()
            },
            

            cacheDOMElements() {
            this.dom = {
            // القوائم الرئيسية
            editor: document.getElementById('editor'),
            chatMessages: document.getElementById('chatMessages'),
            sidebarNav: document.getElementById('sidebarNav'),
            bottomNavMenu: document.getElementById('bottomNavMenu'),
            loginStatusArea: document.getElementById('loginStatusArea'),
            imageAttachedIndicator: document.getElementById('imageAttachedIndicator'),
            
            // النوافذ (Modals)
            mathModal: document.getElementById('mathModal'),
            photoModal: document.getElementById('photoModal'),
            drawingModal: document.getElementById('drawingModal'),
            authModal: document.getElementById('authModal'),
            savedChatsModal: document.getElementById('savedChatsModal'),

            // عناصر متنوعة
            darkModeToggle: document.getElementById('darkModeToggle'),
            plusBtn: document.getElementById('plusBtn'),
            fileInputForEquation: document.getElementById('fileInputForEquation'),
            mathField: document.getElementById('mathInput'),
            canvas: document.getElementById('drawingCanvas'),
            cameraStream: document.getElementById('cameraStream'),
            confirmImageBtn: document.getElementById('confirmImageBtn'),
            reviewImagePreview: document.getElementById('reviewImagePreview'),
            imageReviewArea: document.getElementById('imageReviewArea'),
            insertUpdateBtn: document.getElementById('insertUpdateBtn'),
            emailInput: document.getElementById('emailInput'), 
            passwordInput: document.getElementById('passwordInput'),
            authSubmitBtn: document.getElementById('authSubmitBtn'),
            contactMenu: document.getElementById('contactMenu'),
            showContactBtn: document.getElementById('showContactBtn'),
            openSidebarBtn: document.getElementById('openSidebarBtn'),
            toggleStageDropdownBtn: document.getElementById('toggleStageDropdownBtn'),
            toggleExportDropdownBtn: document.getElementById('toggleExportDropdownBtn'),
            closeSidebarBtn: document.getElementById('closeSidebarBtn'),
            sendMessageBtn: document.getElementById('sendMessageBtn')
                       };
            },

            initializeChatHistory() {
                this.state.chatHistory = [
                { role: "user", parts: [{ text: "مرحباً! عرّف عن نفسك." }] },
                { role: "model", parts: [{ text: "أنا 🤖 المساعد الذكي لطلاب الرياضيات من كل الفئات العمرية 👧🧒‍🎓 أشرح، أوضّح، وأساعدك خطوة بخطوة حتى تفهم الرياضيات وتحبّها ❤️🚀 تم تطويري بعناية من قبل الأستاذ محمد جمال نعمه 👨‍💻 الحاصل على 🎓 Master of Mathematics من جامعة Gaziantep" }] }
                ];
            },

            setupEventListeners() {
                // --- Header ---
            this.dom.openSidebarBtn.addEventListener('click', () => this.ui.openSidebar());
            this.dom.toggleStageDropdownBtn.addEventListener('click', () => this.ui.toggleDropdown('stageDropdown'));
            this.dom.toggleExportDropdownBtn.addEventListener('click', () => this.ui.toggleDropdown('exportDropdown'));
            this.dom.darkModeToggle.addEventListener('click', () => this.theme.toggle());
            document.getElementById('selectStageElementary').addEventListener('click', () => { this.stage.select('elementary', 'ابتدائي'); this.ui.toggleDropdown('stageDropdown'); });
            document.getElementById('selectStagePreparatory').addEventListener('click', () => { this.stage.select('preparatory', 'إعدادي'); this.ui.toggleDropdown('stageDropdown'); });
            document.getElementById('selectStageSecondary').addEventListener('click', () => { this.stage.select('secondary', 'ثانوي'); this.ui.toggleDropdown('stageDropdown'); });
            document.getElementById('selectStageHigherEd').addEventListener('click', () => { this.stage.select('higher_ed', 'جامعي'); this.ui.toggleDropdown('stageDropdown'); });
            document.getElementById('exportPdfBtn').addEventListener('click', () => { this.export.toPdf(); this.ui.toggleDropdown('exportDropdown'); });
            document.getElementById('exportWordBtn').addEventListener('click', () => { this.export.toWord(); this.ui.toggleDropdown('exportDropdown'); });

            // --- Sidebar ---
            this.dom.closeSidebarBtn.addEventListener('click', () => this.ui.closeSidebar());
            document.getElementById('startNewChatBtn').addEventListener('click', () => { this.chat.startNew(); this.ui.closeSidebar(); });
            document.getElementById('saveCurrentChatBtn').addEventListener('click', () => { this.data.saveChat(); this.ui.closeSidebar(); });
            document.getElementById('savedChatsLink').addEventListener('click', () => { this.data.loadSavedChats(); this.ui.closeSidebar(); });
            document.getElementById('toggleLibraryBtn').addEventListener('click', () => this.Library.toggleLibrary());
            this.dom.showContactBtn.addEventListener('click', () => this.ui.showContactMenu());
            document.getElementById('hideContactMenuBtn').addEventListener('click', () => this.ui.hideContactMenu());

            // --- Input Area ---
            this.dom.sendMessageBtn.addEventListener('click', () => this.chat.send());
            this.dom.plusBtn.addEventListener('click', () => this.ui.toggleBottomNav());
            document.getElementById('openMathModalBtn').addEventListener('click', () => this.math.openModal());
            document.getElementById('openCalculatorBtn').addEventListener('click', () => ScientificCalculator.open());
            this.dom.imageAttachedIndicator.addEventListener('click', () => this.photo.open());
        
            // --- BOTTOM NAVIGATION ---
            document.getElementById('closeBottomNavBtn').addEventListener('click', () => this.ui.closeBottomNav());
            document.getElementById('bottomNavMenu').addEventListener('click', (e) => {
            const toolBtn = e.target.closest('.bottom-nav-btn');
            if (!toolBtn) return;
            const tool = toolBtn.dataset.tool;
            this.ui.closeBottomNav(); 
            switch(tool) {
                case 'open-camera': this.photo.open(); break;
                case 'open-file': this.dom.fileInputForEquation.click(); break;
                case 'open-drawing': this.drawing.open(); break;
                case 'geometry-workspace': this.GeometryWorkspace.open(); break;
                case 'matrix-workspace': this.MatrixWorkspace.open(); break; 
                case 'equation-builder': alert("باني المعادلات قيد التطوير!"); break;
                case 'calculus-workspace': this.CalculusWorkspace.open(); break;
            }
            });
        
            // --- General Modal Close Button ---
            document.querySelectorAll('.modal-close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const modalId = btn.dataset.modalId || btn.closest('.app-modal').id;
                if (document.getElementById(modalId)) {
                   document.getElementById(modalId).style.display = 'none';
                }
            });
            });

            // --- Specific Modals ---
            // Math Modal
            document.getElementById('cancelMathModalBtn').addEventListener('click', () => this.math.closeModal());
            this.dom.insertUpdateBtn.addEventListener('click', () => {
            if (this.state.editingElement) this.math.update();
            else this.math.insert();
            });

            // Photo Modal
            document.getElementById('cancelPhotoModalBtn').addEventListener('click', () => this.photo.close());
            document.getElementById('selectImageFileBtn').addEventListener('click', () => document.getElementById('imageFileInput').click());
            document.getElementById('openCameraBtn').addEventListener('click', () => this.photo.openCamera());
            document.getElementById('captureImageBtn').addEventListener('click', () => this.photo.capture());
            document.getElementById('imageFileInput').addEventListener('change', (event) => this.photo.previewFile(event));
            document.getElementById('clearAttachmentBtn').addEventListener('click', () => this.photo.clearAttachment(true));
            this.dom.confirmImageBtn.addEventListener('click', () => this.photo.confirm());

            // Drawing Modal
            document.getElementById('cancelDrawingBtn').addEventListener('click', () => this.drawing.close());
            document.getElementById('clearCanvasBtn').addEventListener('click', () => this.drawing.clear());
            document.getElementById('processDrawingBtn').addEventListener('click', () => this.drawing.process());
            document.getElementById('penWidth').addEventListener('change', (e) => this.drawing.setPenWidth(e.target.value));
            document.getElementById('penColor').addEventListener('change', (e) => this.drawing.setPenColor(e.target.value));

            // Auth Modal
            document.getElementById('cancelAuthModalBtn').addEventListener('click', () => this.auth.closeModal());
            document.getElementById('toggleAuthModeLink').addEventListener('click', (e) => { e.preventDefault(); this.auth.toggleMode(); });
            document.getElementById('forgotPasswordLink').addEventListener('click', () => this.auth.resetPassword());
            this.dom.authSubmitBtn.addEventListener('click', () => this.auth.handleAuthSubmit());

            // Saved Chats Modal
            document.getElementById('closeSavedChatsModalBtn').addEventListener('click', () => this.data.closeLoadModal());
        
            

            // --- Drawing Canvas Events (for drawing modal) ---
            this.dom.canvas.addEventListener('mousedown', (e) => this.drawing.startDrawing(e));
            this.dom.canvas.addEventListener('mousemove', (e) => this.drawing.draw(e));
            this.dom.canvas.addEventListener('mouseup', () => this.drawing.stopDrawing());
            this.dom.canvas.addEventListener('mouseout', () => this.drawing.stopDrawing());
            this.dom.canvas.addEventListener('touchstart', (e) => this.drawing.startDrawing(e));
            this.dom.canvas.addEventListener('touchmove', (e) => this.drawing.draw(e));
            this.dom.canvas.addEventListener('touchend', () => this.drawing.stopDrawing());
            this.dom.canvas.addEventListener('touchcancel', () => this.drawing.stopDrawing());

            // --- Dynamic Content & Global Events ---
            this.dom.chatMessages.addEventListener('click', (event) => {
            const shareBtn = event.target.closest('.share-btn');
            const rateGoodBtn = event.target.closest('.rate-good-btn');
            const rateBadBtn = event.target.closest('.rate-bad-btn');
            const mathExpression = event.target.closest('.math-expression');

            if (shareBtn) this.export.shareMessageAsImage(shareBtn);
            if (rateGoodBtn) this.ui.rateMessage(rateGoodBtn, 'good');
            if (rateBadBtn) this.ui.rateMessage(rateBadBtn, 'bad');
            if (mathExpression) this.math.editExisting(mathExpression);
            });

            // --- Editor specific events ---
            this.dom.editor.addEventListener('paste', (e) => this.editor.handlePaste(e));
            this.dom.editor.addEventListener('click', () => this.editor.saveCursor());
            this.dom.editor.addEventListener('keyup', () => this.editor.saveCursor());
            this.dom.editor.addEventListener('focus', () => this.editor.saveCursor());

            // --- Window events ---
            document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.math.closeModal(); this.photo.close(); this.drawing.close();
                this.auth.closeModal(); this.data.closeLoadModal();
                this.ui.closeSidebar(); this.ui.closeBottomNav();
                if(this.GeometryWorkspace.dom.modal) this.GeometryWorkspace.dom.modal.style.display = 'none';
            }
            });
            },

            displayWelcomeMessage() {
        const welcomeMsgParts = this.state.chatHistory[1].parts; 
        if (welcomeMsgParts && welcomeMsgParts.length > 0) {
            this.chat.displayMessage(welcomeMsgParts[0].text, 'outgoing'); 
        }
        this.chat.scrollToBottom(); 
            },
    
            // الكائن المسؤول عن إدارة ورسم المخططات البيانية باستخدام Chart.js
            chart: { 
            // دالة إنشاء وعرض الرسم البياني
            render(canvasId, config) {
                const canvas = document.getElementById(canvasId);
                if (!canvas) {
                    console.error(`Canvas with id ${canvasId} not found`);
                    return;
                }

                const ctx = canvas.getContext('2d');
                
                // تدمير الرسم البياني القديم إذا كان موجوداً
                if (MathApp.state.chartInstances[canvasId]) {
                    MathApp.state.chartInstances[canvasId].destroy();
                }

                try {
                    // إنشاء رسم بياني جديد
                    // يتم تخزين مثيل الرسم البياني في MathApp.state.chartInstances
                    MathApp.state.chartInstances[canvasId] = new Chart(ctx, config);
                    console.log(`Chart.js: الرسم البياني ${canvasId} تم إنشاؤه بنجاح.`);
                } catch (error) {
                    console.error('Error creating chart:', error);
                    // عرض رسالة خطأ واضحة للمستخدم مكان الرسم
                    canvas.parentElement.innerHTML = `<div style="color: var(--delete-bg); padding: 20px; text-align: center; border: 1px dashed var(--delete-bg); border-radius: 8px; margin: 10px 0;">فشل في إنشاء الرسم البياني. يرجى مراجعة الإدخال.</div>`;
                }
            },

            // دالة تدمير رسم بياني محدد
            destroy(canvasId) {
                if (MathApp.state.chartInstances[canvasId]) {
                    MathApp.state.chartInstances[canvasId].destroy();
                    delete MathApp.state.chartInstances[canvasId];
                    console.log(`Chart.js: الرسم البياني ${canvasId} تم تدميره.`);
                }
            },

            // دالة تدمير جميع الرسوم البيانية
            destroyAll() {
                Object.keys(MathApp.state.chartInstances).forEach(canvasId => {
                    this.destroy(canvasId);
                });
                console.log('Chart.js: تم تدمير جميع الرسوم البيانية النشطة.');
            }
            },
            // ==================== MATH MODULE ====================
            math: {
            openModal() {
                MathApp.state.editingElement = null;
                    MathApp.dom.mathField.value = '';
                    MathApp.dom.insertUpdateBtn.textContent = 'إدراج المعادلة';
                    MathApp.dom.mathModal.style.display = 'block';
                    MathApp.dom.mathField.focus();
                },
                
                closeModal() {
                    MathApp.dom.mathModal.style.display = 'none';
                    MathApp.state.editingElement = null;
                    MathApp.editor.restoreCursor();
                },
                
                editExisting(element) {
                    MathApp.state.editingElement = element;
                    const latex = element.getAttribute('data-latex');
                    MathApp.dom.mathField.value = latex;
                    MathApp.dom.insertUpdateBtn.textContent = 'تعديل المعادلة';
                    MathApp.dom.mathModal.style.display = 'block';
                    MathApp.dom.mathField.focus();
                },

                insert() {
                    const latex = MathApp.dom.mathField.value.trim();
                    if (!latex) return;

                    const mathSpan = document.createElement('span');
                    mathSpan.className = 'math-expression';
                    mathSpan.setAttribute('contenteditable', 'false');
                    mathSpan.setAttribute('data-latex', latex);
                    mathSpan.setAttribute('onclick', 'MathApp.math.editExisting(this)');
                    
                    try {
                        katex.render(latex, mathSpan, {
                            throwOnError: false,
                            displayMode: false,
                            output: 'html'
                        });
                    } catch (e) {
                        console.error("KaTeX Error during editor insertion:", e);
                        mathSpan.textContent = `[خطأ KaTeX] ${latex}`;
                    }

                    const range = MathApp.state.currentCursorPosition;
                    
                    if (range && range.startContainer && MathApp.dom.editor.contains(range.startContainer)) {
                        range.deleteContents();
                        range.insertNode(mathSpan);
                        
                        const spaceNode = document.createTextNode('\u00A0'); 
                        range.setStartAfter(mathSpan);
                        range.insertNode(spaceNode);
                        
                        MathApp.editor.setCursorAfter(spaceNode);
                    } else {
                        MathApp.dom.editor.appendChild(mathSpan);
                        MathApp.dom.editor.appendChild(document.createTextNode('\u00A0'));
                        MathApp.editor.setCursorToEnd();
                    }

                    MathApp.math.closeModal();
                },

                update() {
                    if (!MathApp.state.editingElement) return;
                    
                    const element = MathApp.state.editingElement;
                    const latex = MathApp.dom.mathField.value.trim();
                    
                    if (!latex) {
                        element.remove();
                    } else {
                        element.setAttribute('data-latex', latex);
                        try {
                            katex.render(latex, element, {
                                throwOnError: false,
                                displayMode: false
                            });
                        } catch (e) {
                            element.textContent = `[خطأ KaTeX] ${latex}`;
                        }
                    }
                    
                    MathApp.math.closeModal();
                }
            },
            // ==================== PHOTO MODULE ====================
            photo: {
                open() {
                    MathApp.dom.photoModal.style.display = 'block';
                    MathApp.photo.updateReviewArea();
                },
                
                close() {
                    MathApp.dom.photoModal.style.display = 'none';
                    MathApp.photo.stopCamera();
                },

                openCamera() {
                    const cameraArea = document.getElementById('cameraCaptureArea');
                    cameraArea.style.display = 'block';
                    MathApp.dom.confirmImageBtn.disabled = true;

                    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
                        .then(stream => {
                            MathApp.state.cameraStream = stream;
                            MathApp.dom.cameraStream.srcObject = stream;
                        })
                        .catch(err => {
                            console.error("Error accessing camera: ", err);
                            MathApp.ui.showToast("تعذر الوصول إلى الكاميرا. تأكد من إعطاء الأذونات اللازمة.");
                            cameraArea.style.display = 'none';
                        });
                },

                stopCamera() {
                    const cameraArea = document.getElementById('cameraCaptureArea');
                    if (MathApp.state.cameraStream) {
                        MathApp.state.cameraStream.getTracks().forEach(track => track.stop());
                        MathApp.state.cameraStream = null;
                        cameraArea.style.display = 'none';
                    }
                },

                previewFile(event) {
                    const file = event.target.files[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            MathApp.state.selectedImageBase64 = e.target.result.split(',')[1];
                            MathApp.state.selectedImageMimeType = file.type;
                            MathApp.photo.updateReviewArea(e.target.result);
                        };
                        reader.readAsDataURL(file);
                        MathApp.photo.stopCamera();
                    }
                },

                capture() {
                    const video = MathApp.dom.cameraStream;
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                    const mimeType = 'image/jpeg';
                    const dataURL = canvas.toDataURL(mimeType, 0.9);
                    
                    MathApp.state.selectedImageBase64 = dataURL.split(',')[1];
                    MathApp.state.selectedImageMimeType = mimeType;
                    MathApp.photo.stopCamera();
                    MathApp.photo.updateReviewArea(dataURL);
                },

                updateReviewArea(dataURL = null) {
                    const base64Data = dataURL || (MathApp.state.selectedImageBase64 ? `data:${MathApp.state.selectedImageMimeType};base64,${MathApp.state.selectedImageBase64}` : null);

                    if (base64Data) {
                        MathApp.dom.reviewImagePreview.src = base64Data;
                        MathApp.dom.imageReviewArea.style.display = 'block';
                        MathApp.dom.confirmImageBtn.disabled = false;
                        document.getElementById('photoSelectionArea').style.display = 'none';
                    } else {
                        MathApp.dom.imageReviewArea.style.display = 'none';
                        MathApp.dom.confirmImageBtn.disabled = true;
                        document.getElementById('photoSelectionArea').style.display = 'block';
                    }
                },

                confirm() {
                    MathApp.dom.imageAttachedIndicator.style.display = 'flex';
                    MathApp.photo.close();
                },

                clearAttachment(showConfirm = false) {
                    const doClear = () => {
                        MathApp.state.selectedImageBase64 = null;
                        MathApp.state.selectedImageMimeType = null;
                        document.getElementById('imageFileInput').value = null;
                        MathApp.dom.imageAttachedIndicator.style.display = 'none';
                        MathApp.photo.updateReviewArea();
                        MathApp.photo.stopCamera();
                    };
                    
                    if (showConfirm) {
                        MathApp.ui.showConfirm('هل أنت متأكد من إزالة الصورة المرفقة؟', doClear);
                    } else {
                        doClear();
                    }
                }
            },
            // ==================== LIBRARY MODULE  ====================
            Library: {
                isLibraryOpen: false,

    // تهيئة المكتبة
    init() {
        this.renderLibraryContent();
    },

    // فتح/إغلاق المكتبة الرئيسية
    toggleLibrary() {
        const content = document.getElementById('library-content');
        const icon = document.getElementById('library-main-icon');
        
        if (!content || !icon) return;

        this.isLibraryOpen = !this.isLibraryOpen;

        if (this.isLibraryOpen) {
            // فتح المكتبة
            content.style.maxHeight = content.scrollHeight + "px";
            icon.innerHTML = '▼';
            icon.style.transform = 'rotate(90deg)';
            
            // تحديث الارتفاع بعد التحميل الكامل
            setTimeout(() => {
                content.style.maxHeight = content.scrollHeight + "px";
            }, 100);
        } else {
            // إغلاق المكتبة
            content.style.maxHeight = null;
            icon.innerHTML = '▶';
            icon.style.transform = 'rotate(0deg)';
            
            // إغلاق جميع المواضيع المفتوحة
            this.closeAllTopics();
        }
    },

    // إغلاق جميع المواضيع
    closeAllTopics() {
        document.querySelectorAll('.lesson-list').forEach(list => {
            list.style.maxHeight = null;
            if (list.previousElementSibling) {
                list.previousElementSibling.classList.remove('active');
                const icon = list.previousElementSibling.querySelector('.icon');
                if (icon) icon.innerHTML = '▶';
            }
        });
    },

    // عرض محتوى المكتبة (المواضيع والدروس)
    renderLibraryContent() {
        const container = document.getElementById('library-content');
        if (!container || typeof libraryData === 'undefined') {
            console.warn('Library container or libraryData not found.');
            return;
        }

        container.innerHTML = '';

        libraryData.forEach((topic) => {
            // إنشاء عنوان الموضوع
            const topicHeader = document.createElement('div');
            topicHeader.className = 'topic-header';
            topicHeader.onclick = (e) => {
                e.stopPropagation();
                this.toggleTopic(topicHeader);
            };
            topicHeader.innerHTML = `
                <span>${topic.icon} ${topic.topic}</span>
                <span class="icon">▶</span>
            `;
            container.appendChild(topicHeader);

            // إنشاء قائمة الدروس
            const lessonList = document.createElement('div');
            lessonList.className = 'lesson-list';
            
            topic.lessons.forEach(lesson => {
                const lessonItem = document.createElement('a');
                lessonItem.className = 'lesson-item';
                lessonItem.href = '#';
                lessonItem.textContent = lesson.title;
                lessonItem.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.sendLessonToChat(lesson.title, lesson.content);
                    MathApp.ui.closeSidebar();
                };
                lessonList.appendChild(lessonItem);
            });

            container.appendChild(lessonList);
        });
    },

    // فتح/إغلاق موضوع معين
    toggleTopic(element) {
        const lessonList = element.nextElementSibling;
        const icon = element.querySelector('.icon');
        const libraryContent = document.getElementById('library-content');

        // إغلاق المواضيع الأخرى
        document.querySelectorAll('.lesson-list').forEach(list => {
            if (list !== lessonList && list.style.maxHeight) {
                list.style.maxHeight = null;
                list.previousElementSibling.classList.remove('active');
                const otherIcon = list.previousElementSibling.querySelector('.icon');
                if (otherIcon) otherIcon.innerHTML = '▶';
            }
        });

        // فتح/إغلاق الموضوع الحالي
        element.classList.toggle('active');
        
        if (lessonList.style.maxHeight) {
            // إغلاق
            lessonList.style.maxHeight = null;
            icon.innerHTML = '▶';
        } else {
            // فتح
            lessonList.style.maxHeight = lessonList.scrollHeight + "px";
            icon.innerHTML = '▼';
        }

        // تحديث ارتفاع المكتبة الرئيسية
        setTimeout(() => {
            if (libraryContent) {
                libraryContent.style.maxHeight = libraryContent.scrollHeight + "px";
            }
        }, 350);
    },

    // إرسال الدرس إلى الدردشة
    sendLessonToChat(title, content) {
        const formattedContent = `
<h3>📚 ${title}</h3>
${content}
<p style="background: #e3f2fd; padding: 10px; border-radius: 5px; margin: 10px 0; border-right: 4px solid var(--primary-color);">
    💡 <strong>ملاحظة:</strong> يمكنك طرح أي سؤال متعلق بهذا الدرس وسأساعدك في فهمه بشكل أفضل.
</p>
        `.trim();

        // عرض في الدردشة
        MathApp.chat.displayMessage(formattedContent, 'outgoing');
        
        // إضافة للتاريخ
        MathApp.state.chatHistory.push({
            role: "model",
            parts: [{ text: `[درس من المكتبة: ${title}]\n\n${content}` }]
        });

        MathApp.chat.scrollToBottom();
        
        // إظهار رسالة نجاح
        MathApp.ui.showToast(`✅ تم عرض درس: ${title}`);
    }
            },
            };

            window.MathApp = MathApp;  
            // ==================== OCR MANAGER (التعرف على الخط اليدوي) ====================
            const OCRManager = {
    // ... (كل محتوى OCRManager يبقى كما هو) ...
    apiKey: 'AIzaSyAY7R9zn9mzcxULbiQo-he2qozytuxVJZQ', // نفس مفتاح Gemini
    
    // التعرف على النص من الكانفاس
    async recognizeFromCanvas(canvasElement) {
        try {
            MathApp.ui.showToast('🔍 جاري التعرف على الكتابة اليدوية...');
            
            // تحويل الكانفاس إلى Base64
            const dataURL = canvasElement.toDataURL('image/png');
            const base64Data = dataURL.split(',')[1];
            
            // استخدام Gemini Vision للتعرف على الخط
            const result = await this.recognizeWithGemini(base64Data);
            
            if (result) {
                MathApp.dom.editor.textContent = result;
                MathApp.editor.setCursorToEnd();
                MathApp.ui.showToast('✅ تم التعرف على النص بنجاح!');
                return result;
            } else {
                throw new Error('لم يتم العثور على نص');
            }
            
        } catch (error) {
            console.error('OCR Error:', error);
            MathApp.ui.showToast('❌ فشل التعرف على الكتابة: ' + error.message, 'error');
            return null;
        }
    },
    
    // التعرف باستخدام Gemini Vision API
    async recognizeWithGemini(base64Image) {
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.apiKey}`;
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            {
                                text: "استخرج النص أو المعادلات الرياضية من هذه الصورة. اكتب المعادلات بصيغة LaTeX بين علامات $. أعطني النص فقط بدون أي تفسيرات أو مقدمات."
                            },
                            {
                                inlineData: {
                                    mimeType: "image/png",
                                    data: base64Image
                                }
                            }
                        ]
                    }],
                    generationConfig: {
                        temperature: 0.4,
                        maxOutputTokens: 2048,
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            const text = data.candidates[0]?.content?.parts[0]?.text;
            
            return text ? text.trim() : null;
            
        } catch (error) {
            console.error('Gemini Vision API Error:', error);
            throw error;
        }
    },
    
    // التعرف من صورة مرفوعة
    async recognizeFromImage(imageFile) {
        try {
            MathApp.ui.showToast('🔍 جاري تحليل الصورة...');
            
            const reader = new FileReader();
            
            return new Promise((resolve, reject) => {
                reader.onload = async (e) => {
                    try {
                        const base64Data = e.target.result.split(',')[1];
                        const result = await this.recognizeWithGemini(base64Data);
                        
                        if (result) {
                            MathApp.dom.editor.textContent = result;
                            MathApp.editor.setCursorToEnd();
                            MathApp.ui.showToast('✅ تم استخراج النص من الصورة!');
                            resolve(result);
                        } else {
                            throw new Error('لم يتم العثور على نص في الصورة');
                        }
                    } catch (error) {
                        reject(error);
                    }
                };
                
                reader.onerror = () => reject(new Error('فشل قراءة الصورة'));
                reader.readAsDataURL(imageFile);
            });
            
        } catch (error) {
            console.error('Image OCR Error:', error);
            MathApp.ui.showToast('❌ فشل استخراج النص: ' + error.message, 'error');
            return null;
        }
    }
            };

            // هذه الدوال سيتم ربطها بالكائن MathApp.drawing
            MathApp.drawing.processWithOCR = async function() {
    const canvas = MathApp.dom.canvas;
    const choice = await this.showProcessChoice();
    
    if (choice === 'ocr') {
        const text = await OCRManager.recognizeFromCanvas(canvas);
        if (text) {
            MathApp.drawing.close();
            MathApp.ui.showToast('✅ تم إدراج النص المستخرج');
        }
    } else if (choice === 'image') {
        const dataURL = canvas.toDataURL('image/png');
        MathApp.state.selectedImageMimeType = 'image/png';
        MathApp.state.selectedImageBase64 = dataURL.split(',')[1];
        MathApp.drawing.close();
        MathApp.photo.open();
        MathApp.photo.confirm();
        MathApp.ui.showToast('تم إرفاق الرسم بنجاح.');
    }
            };

            MathApp.drawing.showProcessChoice = function() {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.7); display: flex;
            justify-content: center; align-items: center; z-index: 999999;
        `;
        modal.innerHTML = `
            <div style="background: var(--bg-container); padding: 30px; border-radius: 15px; max-width: 400px; text-align: center;">
                <h3 style="margin-bottom: 20px; color: var(--primary-color);">كيف تريد معالجة الرسم؟</h3>
                <button id="ocrChoice" class="btn btn-primary" style="width: 100%; margin-bottom: 10px; padding: 15px;">✍️ التعرف على الخط (OCR)</button>
                <button id="imageChoice" class="btn btn-secondary" style="width: 100%; margin-bottom: 10px; padding: 15px;">🖼️ إرسال كصورة</button>
                <button id="cancelChoice" class="btn" style="width: 100%; background: var(--secondary-bg); color: white; padding: 10px;">إلغاء</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.getElementById('ocrChoice').onclick = () => { modal.remove(); resolve('ocr'); };
        document.getElementById('imageChoice').onclick = () => { modal.remove(); resolve('image'); };
        document.getElementById('cancelChoice').onclick = () => { modal.remove(); resolve(null); };
    });
            };

            // ==================== PWA MANAGER ====================
            const PWAManager = {
    deferredPrompt: null,
    swRegistration: null,
    
    async init() {
        await this.registerServiceWorker();
        this.monitorConnection();
        this.setupInstallPrompt();
        this.checkForUpdates();
        this.handleShortcuts();
        console.log('✅ PWA Manager initialized');
    },
    
    async registerServiceWorker() {
        if (!('serviceWorker' in navigator)) {
            console.warn('⚠️ Service Worker not supported');
            return;
        }
        
        try {
            this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
                scope: '/'
            });
            
            console.log('✅ Service Worker registered:', this.swRegistration.scope);
            
            this.swRegistration.addEventListener('updatefound', () => {
                const newWorker = this.swRegistration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        this.showUpdateNotification();
                    }
                });
            });
            
        } catch (error) {
            console.error('❌ Service Worker registration failed:', error);
        }
    },
    
    monitorConnection() {
        const offlineIndicator = document.getElementById('offlineIndicator');
        if (!offlineIndicator) {
            console.warn('Offline indicator not found');
            return;
        }
        
        const updateOnlineStatus = () => {
            if (navigator.onLine) {
                offlineIndicator.style.display = 'none';
                MathApp.ui.showToast('✅ عدت متصلاً بالإنترنت', false);
            } else {
                offlineIndicator.style.display = 'block';
                MathApp.ui.showToast('⚠️ أنت الآن في وضع Offline', false);
            }
        };
        
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        
        if (!navigator.onLine) {
            offlineIndicator.style.display = 'block';
        }
    },
    
    setupInstallPrompt() {
        const installBanner = document.getElementById('pwaInstallBanner');
        const installBtn = document.getElementById('pwaInstallBtn');
        const closeBanner = document.getElementById('pwaCloseBanner');
        
        if (!installBanner || !installBtn || !closeBanner) {
            console.warn('Install banner elements not found');
            return;
        }
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            
            if (window.matchMedia('(display-mode: standalone)').matches) {
                return;
            }
            
            const lastDismissed = localStorage.getItem('pwa_banner_dismissed');
            if (lastDismissed) {
                const daysSince = (Date.now() - parseInt(lastDismissed)) / (1000 * 60 * 60 * 24);
                if (daysSince < 7) return;
            }
            
            setTimeout(() => {
                installBanner.style.display = 'block';
            }, 30000);
        });
        
        installBtn.addEventListener('click', async () => {
            if (!this.deferredPrompt) return;
            
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            console.log(`User choice: ${outcome}`);
            
            if (outcome === 'accepted') {
                MathApp.ui.showToast('🎉 شكراً لتثبيت التطبيق!', false);
            }
            
            this.deferredPrompt = null;
            installBanner.style.display = 'none';
        });
        
        closeBanner.addEventListener('click', () => {
            installBanner.style.display = 'none';
            localStorage.setItem('pwa_banner_dismissed', Date.now().toString());
        });
        
        window.addEventListener('appinstalled', () => {
            MathApp.ui.showToast('✅ تم تثبيت التطبيق بنجاح!', false);
            installBanner.style.display = 'none';
        });
    },
    
    showUpdateNotification() {
        const updateNotif = document.getElementById('updateNotification');
        const updateBtn = document.getElementById('updateBtn');
        
        if (!updateNotif || !updateBtn) return;
        
        updateNotif.style.display = 'block';
        
        updateBtn.addEventListener('click', () => {
            if (this.swRegistration && this.swRegistration.waiting) {
                this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
                
                navigator.serviceWorker.addEventListener('controllerchange', () => {
                    window.location.reload();
                });
            }
        });
        
        setTimeout(() => {
            updateNotif.style.display = 'none';
        }, 10000);
    },
    
    checkForUpdates() {
        if (!this.swRegistration) return;
        
        setInterval(() => {
            this.swRegistration.update();
        }, 60 * 60 * 1000);
        
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.swRegistration.update();
            }
        });
    },
    
    handleShortcuts() {
        const urlParams = new URLSearchParams(window.location.search);
        const action = urlParams.get('action');
        
        switch (action) {
            case 'new-chat':
                MathApp.chat.startNew();
                break;
            case 'library':
                MathApp.Library.toggleLibrary();
                break;
            case 'saved-chats':
                MathApp.data.loadSavedChats();
                break;
        }
    },

    isStandalone() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone ||
               document.referrer.includes('android-app://');
    }
            };

            // ==================== FINAL INITIALIZATION ====================
            document.addEventListener('DOMContentLoaded', () => {
            MathApp.init();
            PWAManager.init();
            });
