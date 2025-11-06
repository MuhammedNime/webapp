
 // ==================== DATA MODULE ====================
export const data = {
                loadSavedChats() {
                    if (!window.MathApp.auth.currentUser) {
                        window.MathApp.ui.showToast('يرجى تسجيل الدخول لعرض المحادثات المحفوظة.');
                        window.MathApp.auth.openModal('login');
                        return;
                    }

                    const uid = window.MathApp.auth.currentUser.uid;
                    const db = firebase.firestore();
                    const listContainer = document.getElementById('savedChatsList');
                    
                    window.MathApp.dom.savedChatsModal.style.display = 'block';
                    listContainer.innerHTML = '<p style="text-align: center;">جاري تحميل الدردشات...</p>';

                    db.collection('userChats').doc(uid).collection('chats')
                      .orderBy('isPinned', 'desc')
                      .orderBy('createdAt', 'desc')
                      .limit(30)
                      .get()
                      .then(snapshot => {
                          if (snapshot.empty) {
                              listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">لم يتم العثور على محادثات محفوظة.</p>';
                              return;
                          }
                          
                          listContainer.innerHTML = '';
                          snapshot.forEach(doc => {
                              const chat = doc.data();
                              const chatDate = chat.createdAt ? chat.createdAt.toDate().toLocaleString('ar-EG') : 'بدون تاريخ';
                              
                              const item = document.createElement('div');
                              item.id = `chat-item-${doc.id}`;
                              item.style.cssText = `
                                  display: flex; justify-content: space-between; align-items: center;
                                  padding: 12px; border-bottom: 1px solid var(--modal-border);
                                  transition: background 0.2s;
                              `;

                              const titleDiv = document.createElement('div');
                              titleDiv.onclick = () => window.MathApp.data.loadSpecificChat(doc.id);
                              titleDiv.style.cursor = 'pointer';
                              titleDiv.style.flexGrow = '1';
                              
                              const title = document.createElement('strong');
                              const titleText = (chat.isPinned ? '📌 ' : '') + (chat.title || 'محادثة بلا عنوان');
                              title.textContent = titleText;
                              title.style.color = 'var(--primary-color)';
                              
                              const dateSpan = document.createElement('span');
                              dateSpan.textContent = chatDate;
                              dateSpan.style.fontSize = '12px';
                              dateSpan.style.color = 'var(--text-secondary)';
                              
                              titleDiv.appendChild(title);
                              titleDiv.appendChild(document.createElement('br'));
                              titleDiv.appendChild(dateSpan);
                              
                              const optionsContainer = document.createElement('div');
                              optionsContainer.className = 'chat-options-container';
                              
                              optionsContainer.innerHTML = `
                                  <button class="chat-options-btn" onclick="window.MathApp.data.toggleChatOptions(event, '${doc.id}')">⋮</button>
                                  <div id="options-dropdown-${doc.id}" class="chat-options-dropdown">
                                      <a href="#" onclick="window.MathApp.data.pinChat(event, '${doc.id}', ${chat.isPinned || false})">
                                          ${chat.isPinned ? 'إلغاء التثبيت' : 'تثبيت'}
                                      </a>
                                      <a href="#" onclick="window.MathApp.data.renameChat(event, '${doc.id}', \`${chat.title || 'محادثة بلا عنوان'}\`)">
                                          إعادة تسمية
                                      </a>
                                      <a href="#" onclick="window.MathApp.data.deleteChat(event, '${doc.id}')" style="color: var(--delete-bg);">
                                          حذف
                                      </a>
                                  </div>
                              `;
                              
                              item.appendChild(titleDiv);
                              item.appendChild(optionsContainer);
                              listContainer.appendChild(item);
                          });
                      })
                      .catch(error => {
                          console.error("Error loading chats: ", error);
                          listContainer.innerHTML = `<p style="text-align: center; color: var(--delete-bg);">حدث خطأ: ${error.message}</p>`;
                      });
                },

                closeLoadModal() {
                    window.MathApp.dom.savedChatsModal.style.display = 'none';
                },

                saveChat() {
    if (!window.MathApp.auth.currentUser) {
        window.MathApp.ui.showToast('يرجى تسجيل الدخول لحفظ المحادثة.', 'error');
        window.MathApp.auth.openModal('login');
        return;
    }
    if (window.MathApp.state.chatHistory.length <= 2) {
        window.MathApp.ui.showToast('لا يوجد شيء لحفظه. ابدأ محادثة أولاً.', 'error');
        return;
    }

    window.MathApp.ui.showToast('جاري حفظ المحادثة...', false);

    const uid = window.MathApp.auth.currentUser.uid;
    const db = firebase.firestore();
    const collectionRef = db.collection('userChats').doc(uid).collection('chats');

    const firstRealQuestion = window.MathApp.state.chatHistory[2]?.parts[0]?.text || 'محادثة جديدة';
    const title = firstRealQuestion.substring(0, 40) + (firstRealQuestion.length > 40 ? '...' : '');

    // نستخدم 'set' مع 'merge: true' للتحديث الآمن
    // ونضيف الحقول الناقصة لضمان التوافق
    const chatData = {
        title: title,
        history: window.MathApp.state.chatHistory,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        isPinned: false // تأكد من وجود هذا الحقل دائماً
    };

    let promise;

    if (window.MathApp.state.currentChatId) {
        // إذا كنا نعدل محادثة موجودة، نستخدم .set()
        // set مع merge:true آمن جداً: يقوم بتحديث الحقول أو إنشائها إذا لم تكن موجودة.
        promise = collectionRef.doc(window.MathApp.state.currentChatId).set(chatData, { merge: true });
    } else {
        // إذا كانت محادثة جديدة، نستخدم .add() للحصول على ID جديد
        promise = collectionRef.add(chatData);
    }

    promise.then((docRef) => {
        // إذا كانت محادثة جديدة، قم بتحديث currentChatId
        if (docRef && docRef.id) {
            window.MathApp.state.currentChatId = docRef.id;
        }
        window.MathApp.ui.showToast('✅ تم حفظ المحادثة بنجاح!', false);
        
        // تحديث قائمة المحادثات المحفوظة إذا كانت مفتوحة
        if (document.getElementById('savedChatsModal')?.style.display === 'block') {
            this.loadSavedChats();
        }
    })
    .catch(error => {
        // هذا هو الجزء الأهم: عرض الخطأ الفعلي للمستخدم
        console.error("FIREBASE SAVE ERROR:", error);
        window.MathApp.ui.showToast(`❌ فشل الحفظ: ${error.message}`, 'error');
    });
},
                loadSpecificChat(chatId) {
                    // --- 🔴 FIX START: Removed incorrect code block here ---
                    if (!window.MathApp.auth.currentUser) return;
                    // --- 🔴 FIX END ---

                    window.MathApp.ui.showConfirm('سيتم استبدال المحادثة الحالية بالمحادثة المحفوظة. هل أنت متأكد؟', () => {
                        const uid = window.MathApp.auth.currentUser.uid;
                        const db = firebase.firestore();
                        
                        db.collection('userChats').doc(uid).collection('chats').doc(chatId).get()
                          .then(doc => {
                              if (!doc.exists) {
                                  window.MathApp.ui.showToast('لم يتم العثور على هذه المحادثة.', 'error');
                                  return;
                              }
                              
                              const chatData = doc.data();
                              const history = chatData.history;
                              
                              window.MathApp.state.chatHistory = history;
                              window.MathApp.state.currentChatId = doc.id;
                              
                              window.MathApp.dom.chatMessages.innerHTML = '';
                              for (let i = 1; i < history.length; i++) {
                                  const msg = history[i];
                                  const content = msg.parts[0].text;
                                  const type = msg.role === 'model' ? 'outgoing' : 'incoming';
                                  
                                  // This assumes saved chats don't have complex parts like images for now.
                                  // For a more robust solution, this part would need to handle different part types.
                                  window.MathApp.chat.displayMessage(content, type, false, null);
                              }
                              
                              window.MathApp.chat.scrollToBottom();
                              window.MathApp.data.closeLoadModal();
                              window.MathApp.ui.closeSidebar();
                              window.MathApp.ui.showToast('تم تحميل المحادثة بنجاح.', false);
                              
                          })
                          .catch(error => {
                              window.MathApp.ui.showToast('حدث خطأ أثناء تحميل المحادثة: ' + error.message, 'error');
                          });
                    });
                },


                deleteChat(event, chatId) {
                    event.stopPropagation();
                    if (!window.MathApp.auth.currentUser) return;

                    window.MathApp.ui.showConfirm('هل أنت متأكد من حذف هذه المحادثة نهائياً؟', () => {
                        const uid = window.MathApp.auth.currentUser.uid;
                        const db = firebase.firestore();
                        
                        db.collection('userChats').doc(uid).collection('chats').doc(chatId).delete()
                          .then(() => {
                              const itemElement = document.getElementById(`chat-item-${chatId}`);
                              if (itemElement) itemElement.remove(); 
                              
                              window.MathApp.ui.showToast('تم الحذف بنجاح.', false);
                              
                              if (window.MathApp.state.currentChatId === chatId) {
                                  window.MathApp.chat.startNew();
                              }
                          })
                          .catch(error => {
                              window.MathApp.ui.showToast('حدث خطأ أثناء الحذف: ' + error.message, 'error');
                          });
                    });
                },

                toggleChatOptions(event, chatId) {
                    event.stopPropagation();
                    const dropdownId = `options-dropdown-${chatId}`;
                    const currentDropdown = document.getElementById(dropdownId);
                    
                    document.querySelectorAll('.chat-options-dropdown.show').forEach(dropdown => {
                        if (dropdown.id !== dropdownId) {
                            dropdown.classList.remove('show');
                        }
                    });
                    
                    currentDropdown.classList.toggle('show');
                },

                pinChat(event, chatId, isCurrentlyPinned) {
                    event.stopPropagation();
                    if (!window.MathApp.auth.currentUser) return;

                    const uid = window.MathApp.auth.currentUser.uid;
                    const db = firebase.firestore();
                    const newPinState = !isCurrentlyPinned;

                    db.collection('userChats').doc(uid).collection('chats').doc(chatId)
                      .update({
                          isPinned: newPinState
                      })
                      .then(() => {
                          window.MathApp.ui.showToast(newPinState ? 'تم تثبيت المحادثة.' : 'تم إلغاء تثبيت المحادثة.', false);
                          window.MathApp.data.loadSavedChats();
                      })
                      .catch(error => {
                          window.MathApp.ui.showToast('حدث خطأ أثناء التثبيت: ' + error.message);
                      });
                },

                renameChat(event, chatId, oldTitle) {
                    event.stopPropagation();
                    if (!window.MathApp.auth.currentUser) return;

                    const newTitle = prompt("أدخل الاسم الجديد للمحادثة:", oldTitle);

                    if (newTitle && newTitle.trim() !== '' && newTitle !== oldTitle) {
                        const uid = window.MathApp.auth.currentUser.uid;
                        const db = firebase.firestore();
                        
                        db.collection('userChats').doc(uid).collection('chats').doc(chatId)
                          .update({
                              title: newTitle
                          })
                          .then(() => {
                              window.MathApp.ui.showToast('تم تحديث الاسم بنجاح.', false);
                              const titleElement = document.querySelector(`#chat-item-${chatId} strong`);
                              if (titleElement) {
                                  const isPinned = titleElement.textContent.startsWith('📌');
                                  titleElement.textContent = (isPinned ? '📌 ' : '') + newTitle;
                              }
                              document.getElementById(`options-dropdown-${chatId}`).classList.remove('show');
                          })
                          .catch(error => {
                              window.MathApp.ui.showToast('حدث خطأ أثناء إعادة التسمية: ' + error.message);
                          });
                    } else {
                        document.getElementById(`options-dropdown-${chatId}`).classList.remove('show');
                    }
                },
            }