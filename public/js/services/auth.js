
 // ==================== AUTH MODULE ====================
    export const auth = {
                firebaseConfig: {
                    apiKey: "AIzaSyBrKIYo05h-acGOoH8zoFd0WfGHV-GBEp4",
                    authDomain: "math-8db6a.firebaseapp.com",
                    projectId: "math-8db6a",
                    storageBucket: "math-8db6a.firebasestorage.app",
                    messagingSenderId: "1097252771745",
                    appId: "1:1097252771745:web:1304cbd705ade4482d5de0",
                    measurementId: "G-Y26E947E4H"
                },
                currentMode: 'login',
                currentUser: null,

                initFirebase() {
                    if (!firebase.apps.length) {
                        firebase.initializeApp(this.firebaseConfig);
                    }

                    firebase.auth().onAuthStateChanged((user) => {
                        this.currentUser = user;
                        this.renderStatus();
                        if (user) {
                            console.log("User logged in:", user.email);
                        } else {
                            console.log("User logged out (Guest mode)");
                        }
                    });
                },

                openModal(mode) {
                    this.currentMode = mode;
                    const title = document.getElementById('authModalTitle');
                    const link = document.getElementById('toggleAuthModeLink');
                    const submitBtn = document.getElementById('authSubmitBtn');
                    const emailInput = window.MathApp.dom.emailInput;
                    const passwordInput = window.MathApp.dom.passwordInput;
                    
                    emailInput.value = '';
                    passwordInput.value = '';
                    
                    if (mode === 'login') {
                        title.textContent = 'سجل الدخول';
                        link.innerHTML = 'ليس لديك حساب؟ سجل اشتراك الآن';
                        submitBtn.textContent = 'سجل الدخول';
                    } else {
                        title.textContent = 'سجل اشتراك جديد';
                        link.innerHTML = 'لديك حساب بالفعل؟ سجل الدخول';
                        submitBtn.textContent = 'إنشاء حساب';
                    }
                    window.MathApp.dom.authModal.style.display = 'block';
                },

                closeModal() {
                    window.MathApp.dom.authModal.style.display = 'none';
                },

                toggleMode() {
                    const newMode = this.currentMode === 'login' ? 'signup' : 'login';
                    this.openModal(newMode);
                },
                
                logout() {
                    window.MathApp.ui.showConfirm('هل أنت متأكد من تسجيل الخروج؟', () => {
                        firebase.auth().signOut().then(() => {
                            window.MathApp.ui.closeSidebar();
                        }).catch((error) => {
                            window.MathApp.ui.showToast("حدث خطأ أثناء تسجيل الخروج: " + error.message);
                        });
                    });
                },

                handleAuthSubmit() {
                    const email = window.MathApp.dom.emailInput.value.trim();
                    const password = window.MathApp.dom.passwordInput.value.trim();
                    
                    if (!email || !password) {
                        window.MathApp.ui.showToast('يرجى إدخال البريد الإلكتروني وكلمة المرور.', 'error');
                        return;
                    }

                    window.MathApp.dom.authSubmitBtn.disabled = true;
                    window.MathApp.dom.authSubmitBtn.textContent = 'جاري...';

                    const auth = firebase.auth();
                    let promise;

                    if (this.currentMode === 'signup') {
                        promise = auth.createUserWithEmailAndPassword(email, password)
                            .then((userCredential) => {
                                const user = userCredential.user;
                                return user.sendEmailVerification()
                                    .then(() => {
                                        return auth.signOut();
                                    })
                                    .then(() => {
                                        window.MathApp.ui.showToast('تم إنشاء الحساب بنجاح! تم إرسال رابط تأكيد إلى بريدك الإلكتروني. يرجى تأكيد البريد أولاً لتسجيل الدخول.');
                                        this.closeModal();
                                        window.MathApp.ui.closeSidebar();
                                        return Promise.resolve();
                                    });
                            });
                    } else {
                        promise = auth.signInWithEmailAndPassword(email, password)
                            .then((userCredential) => {
                                const user = userCredential.user;
                                
                                if (user.emailVerified) {
                                    window.MathApp.ui.showToast('تم تسجيل الدخول بنجاح!');
                                    this.closeModal();
                                    window.MathApp.ui.closeSidebar();
                                    return Promise.resolve();
                                } else {
                                    user.sendEmailVerification();
                                    
                                    return auth.signOut()
                                        .then(() => {
                                            throw new Error('حسابك غير مؤكد بعد. تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني.');
                                        });
                                }
                            });
                    }

                    promise.catch((error) => {
                        let errorMessage = "حدث خطأ غير معروف.";
                        if (error.message.includes('حسابك غير مؤكد')) {
                            errorMessage = error.message;
                        } else if (error.code === 'auth/email-already-in-use') {
                            errorMessage = "هذا البريد الإلكتروني مستخدم بالفعل.";
                        } else if (error.code === 'auth/invalid-email') {
                            errorMessage = "صيغة البريد الإلكتروني غير صحيحة.";
                        } else if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                            errorMessage = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
                        } else {
                            errorMessage = error.message;
                        }
                        window.MathApp.ui.showToast(`خطأ في المصادقة: ${errorMessage}`, 'error');
                    }).finally(() => {
                        window.MathApp.dom.authSubmitBtn.disabled = false;
                        window.MathApp.dom.authSubmitBtn.textContent = this.currentMode === 'signup' ? 'إنشاء حساب' : 'سجل الدخول';
                    });
                },

                resetPassword() {
                    const email = prompt("أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور:");
                    if (email) {
                        firebase.auth().sendPasswordResetEmail(email).then(() => {
                            window.MathApp.ui.showToast("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.");
                        }).catch((error) => {
                            window.MathApp.ui.showToast("حدث خطأ في إرسال رابط إعادة التعيين: " + error.message, 'error');
                        });
                    }
                },

                renderStatus() {
                    const user = this.currentUser;
                    const area = window.MathApp.dom.loginStatusArea;
                    if (!area) return; 

                    area.innerHTML = ''; 
                    if (user) {
                        area.innerHTML = `
                            <p style="font-size: 14px; margin: 0; color: var(--text-secondary);">مرحباً بك،</p>
                            <span style="font-weight: 700; color: var(--primary-color);">${user.email || 'مستخدم مسجل'}</span>
                            <a href="#" class="logout-link" onclick="window.MathApp.auth.logout(); return false;" 
                               style="color: var(--delete-bg); font-size: 14px; text-decoration: none;">تسجيل الخروج</a>
                        `;
                        document.getElementById('savedChatsLink').style.display = 'block';
                    } else {
                        area.innerHTML = `
                            <p style="font-size: 14px; margin: 0; font-weight: 600;">وضع الضيف (Guest)</p>
                            <button class="btn btn-primary" onclick="window.MathApp.auth.openModal('login');" style="width: 100%; padding: 10px; margin-top: 5px; font-size: 14px;">سجل الدخول للحفظ</button>
                        `;
                        document.getElementById('savedChatsLink').style.display = 'none';
                    }
                }
            }
                