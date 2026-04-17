<script setup>
import { ref, onMounted, computed, defineAsyncComponent } from 'vue'

// Асинхронная загрузка компонентов
const Header_main = defineAsyncComponent(() => import('./components/header.vue'))
const LoginMenu = defineAsyncComponent(() => import('./components/login.vue'))
const ChatComponent = defineAsyncComponent(() => import('./components/chat.vue'))

import { auth, db } from './firebase'
import { doc, getDoc, setDoc } from "firebase/firestore"
import { onAuthStateChanged, signOut, signInWithEmailAndPassword } from "firebase/auth"

const currentUserEmail = ref('')
const currentUserUid = ref('')
const role = ref('')
const page = ref('rooms')
const cartOpen = ref(false)
const loginOpen = ref(false)
const isSwitching = ref(false)

// Список аккаунтов
const accounts = ref([])

// Загрузка сохранённых аккаунтов
const loadAccountsFromStorage = () => {
  const saved = localStorage.getItem('apexchat_accounts')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      accounts.value = parsed
    } catch(e) { console.error(e) }
  }
}

// Сохранение аккаунтов
const saveAccountsToStorage = () => {
  localStorage.setItem('apexchat_accounts', JSON.stringify(accounts.value))
}

// Добавление нового аккаунта
const addAccount = (email, uid, userData = null) => {
  const exists = accounts.value.some(acc => acc.email === email)
  if (exists) return false
  
  const hue = (email.length * 97) % 360
  const color = `hsl(${hue}, 55%, 55%)`
  
  let initial = email.charAt(0).toUpperCase()
  if (userData && userData.name) {
    initial = userData.name.charAt(0).toUpperCase()
  }
  
  accounts.value.push({
    email: email,
    uid: uid,
    initial: initial,
    color: color
  })
  
  saveAccountsToStorage()
  return true
}

// Удаление аккаунта
const removeAccount = (email) => {
  const index = accounts.value.findIndex(acc => acc.email === email)
  if (index !== -1) {
    accounts.value.splice(index, 1)
    saveAccountsToStorage()
    return true
  }
  return false
}

// Сохранение сессии
const saveAccountSession = (email, sessionData) => {
  localStorage.setItem(`session_${email}`, JSON.stringify({
    ...sessionData,
    savedAt: Date.now()
  }))
}

// Получение сессии
const getAccountSession = (email) => {
  const saved = localStorage.getItem(`session_${email}`)
  if (saved) {
    try {
      const session = JSON.parse(saved)
      if (Date.now() - session.savedAt < 7 * 24 * 60 * 60 * 1000) {
        return session
      }
    } catch(e) { console.error(e) }
  }
  return null
}

// Переключение аккаунтов
const switchAccount = async (account) => {
  if (account.email === currentUserEmail.value || isSwitching.value) return
  
  isSwitching.value = true
  
  try {
    const session = getAccountSession(account.email)
    
    if (session && session.password) {
      await signOut(auth)
      const userCredential = await signInWithEmailAndPassword(auth, account.email, session.password)
      
      currentUserEmail.value = account.email
      currentUserUid.value = userCredential.user.uid
      await loadRole(userCredential.user.uid)
      
      saveAccountSession(account.email, {
        password: session.password,
        refreshToken: userCredential.user.refreshToken
      })
    }
  } catch (error) {
    console.error("Ошибка при переключении:", error)
    loginOpen.value = true
  } finally {
    isSwitching.value = false
  }
}

// Загрузка роли
const loadRole = async (uid) => {
  const snap = await getDoc(doc(db, "accounts", uid))
  if (snap.exists()) {
    role.value = snap.data().role || ''
  } else {
    role.value = ''
  }
}

// Обработчик аккаунта
const handleAccount = async (email, uid, password, userData = null) => {
  currentUserEmail.value = email
  currentUserUid.value = uid
  
  if (password) {
    saveAccountSession(email, { password: password })
  }
  
  addAccount(email, uid, userData)
  loginOpen.value = false
}

// Выход
const logout = async () => {
  try {
    const currentEmail = currentUserEmail.value
    if (currentEmail) {
      localStorage.removeItem(`session_${currentEmail}`)
    }
    
    await signOut(auth)
    removeAccount(currentEmail)
    
    currentUserEmail.value = ''
    currentUserUid.value = ''
    role.value = ''
    
    if (page.value === 'admin') page.value = 'rooms'
  } catch (error) {
    console.error("Ошибка при выходе:", error)
  }
}

// Инициализация
onMounted(() => {
  loadAccountsFromStorage()
  
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUserEmail.value = user.email
      currentUserUid.value = user.uid
      await loadRole(user.uid)
      addAccount(user.email, user.uid)
    } else if (!isSwitching.value) {
      currentUserEmail.value = ''
      currentUserUid.value = ''
      role.value = ''
    }
  })
})

const changePage = (newPage) => {
  page.value = newPage
}
</script>

<template>
  <div v-if="isSwitching" class="switching-overlay">
    <div class="switching-spinner"></div>
    <p>Переключение аккаунта...</p>
  </div>

  <Header_main
    :accounts="accounts"
    :activeAccountEmail="currentUserEmail"
    :role="role"
    @change="changePage"
    @cart="cartOpen = true"
    @login="loginOpen = true"
    @logout="logout"
    @switch="switchAccount"
  />

  <transition name="fade-slide">
    <LoginMenu
      v-if="loginOpen && !isSwitching"
      :prefillEmail="accounts.find(a => a.email !== currentUserEmail)?.email || ''"
      :isSwitchMode="false"
      @close="loginOpen = false"
      @account="handleAccount"
    />
  </transition>

  <main class="main-content">
    <div v-if="page === 'rooms'" class="rooms-view">
      <div class="rooms-sidebar">
        <div class="rooms-header">
          <span class="rooms-icon">#</span>
          <h4>Каналы</h4>
        </div>
        <div class="rooms-list">
          <div class="room active">
            <span class="room-hash">#</span>
            <span class="room-name">general-chat</span>
          </div>
        </div>
      </div>
      <div class="chat-area">
        <ChatComponent v-if="currentUserEmail" />
        <div v-else class="login-prompt">
          <div class="login-prompt-content">
            <span class="lock-icon">🔒</span>
            <h3>Войдите в аккаунт</h3>
            <p>Чтобы начать общение в чате</p>
            <button @click="loginOpen = true" class="login-prompt-btn">Войти</button>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="page === 'admin' && role === 'admin'" class="admin-view">
      <h2>Админ панель</h2>
      <p>Управление пользователями и настройками</p>
    </div>
  </main>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: #0a0a0f;
  color: #f0ece4;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Switching overlay */
.switching-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(10, 10, 15, 0.95);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  gap: 20px;
}

.switching-overlay p {
  font-family: 'DM Mono', monospace;
  font-size: 12px;
  letter-spacing: 2px;
  color: #c9a96e;
  text-transform: uppercase;
}

.switching-spinner {
  width: 40px;
  height: 40px;
  border: 2px solid rgba(201, 169, 110, 0.2);
  border-top-color: #c9a96e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Main content */
.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 68px);
}

/* Rooms view */
.rooms-view {
  display: flex;
  gap: 20px;
  height: calc(100vh - 108px);
  min-height: 500px;
}

.rooms-sidebar {
  width: 240px;
  background: #0d0d14;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.rooms-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.rooms-icon {
  font-size: 18px;
  color: #c9a96e;
}

.rooms-header h4 {
  font-family: 'Cormorant Garamond', serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #f0ece4;
  text-transform: uppercase;
  margin: 0;
}

.rooms-list {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.room {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: rgba(240, 236, 228, 0.5);
}

.room:hover {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(240, 236, 228, 0.8);
}

.room.active {
  background: rgba(201, 169, 110, 0.1);
  color: #c9a96e;
}

.room-hash {
  font-size: 16px;
}

.room-name {
  font-size: 12px;
  letter-spacing: 0.5px;
}

.chat-area {
  flex: 1;
  background: #0d0d14;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  overflow: hidden;
}

/* Login prompt */
.login-prompt {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #0d0d14 0%, #0a0a0f 100%);
}

.login-prompt-content {
  text-align: center;
  padding: 40px;
}

.lock-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 20px;
  opacity: 0.5;
}

.login-prompt-content h3 {
  font-family: 'Cormorant Garamond', serif;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 2px;
  margin-bottom: 8px;
  color: #f0ece4;
}

.login-prompt-content p {
  font-size: 12px;
  color: rgba(240, 236, 228, 0.4);
  margin-bottom: 24px;
}

.login-prompt-btn {
  background: #c9a96e;
  color: #0a0a0f;
  border: none;
  padding: 10px 24px;
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  letter-spacing: 2px;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.login-prompt-btn:hover {
  background: #d9b97e;
  transform: translateY(-1px);
}

/* Admin view */
.admin-view {
  padding: 40px;
  background: #0d0d14;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.admin-view h2 {
  font-family: 'Cormorant Garamond', serif;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 3px;
  margin-bottom: 16px;
  color: #f0ece4;
}

.admin-view p {
  color: rgba(240, 236, 228, 0.5);
  font-size: 13px;
}

/* Responsive */
@media (max-width: 768px) {
  .main-content {
    padding: 12px;
  }
  
  .rooms-view {
    flex-direction: column;
    height: auto;
  }
  
  .rooms-sidebar {
    width: 100%;
    height: auto;
  }
  
  .chat-area {
    min-height: 500px;
  }
}
</style>