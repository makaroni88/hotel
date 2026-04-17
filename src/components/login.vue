<template>
  <div class="overlay" @click.self="handleClose">
    <transition name="fade-slide">
      <div class="modal" v-if="!isLoading">
        <button class="close-btn" @click="handleClose">✕</button>

        <div class="modal-header">
          <span class="logo-icon">⬡</span>
          <h2>{{ modalTitle }}</h2>
          <p class="subtitle">{{ modalSubtitle }}</p>
        </div>

        <div class="form">
          <div class="field">
            <label>Email</label>
            <input 
              v-model="email" 
              placeholder="you@example.com" 
              autocomplete="email"
              :disabled="isSwitchMode"
            />
          </div>
          <div class="field">
            <label>Пароль</label>
            <input 
              v-model="password" 
              type="password" 
              placeholder="••••••••" 
              autocomplete="current-password"
              @keyup.enter="submit"
            />
          </div>

          <transition name="err">
            <p v-if="error" class="error">{{ error }}</p>
          </transition>

          <button @click="submit" class="primary" :disabled="loading">
            <span v-if="!loading">{{ buttonText }}</span>
            <span v-else class="spinner"></span>
          </button>
        </div>

        <div v-if="!isSwitchMode" class="divider"><span>или</span></div>

        <button 
          v-if="!isSwitchMode" 
          @click="isLogin = !isLogin" 
          class="secondary"
        >
          {{ isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти' }}
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { db } from '../firebase'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

const props = defineProps({
  prefillEmail: {
    type: String,
    default: ''
  },
  isSwitchMode: {
    type: Boolean,
    default: false
  }
})

const email = ref(props.prefillEmail)
const password = ref('')
const error = ref('')
const loading = ref(false)
const isLoading = ref(false)
const isLogin = ref(true)

const emit = defineEmits(['close', 'account'])

const modalTitle = computed(() => {
  if (props.isSwitchMode) return 'Переключение аккаунта'
  return isLogin.value ? 'Вход' : 'Регистрация'
})

const modalSubtitle = computed(() => {
  if (props.isSwitchMode) return `Вход в ${email.value}`
  return isLogin.value ? 'Добро пожаловать' : 'Создать аккаунт'
})

const buttonText = computed(() => {
  if (props.isSwitchMode) return 'Войти'
  return isLogin.value ? 'Войти' : 'Создать аккаунт'
})

// Асинхронная проверка существования аккаунта
const checkAccountExists = async (email) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, 'dummy_password')
    return !!userCredential
  } catch (error) {
    // Если ошибка не связана с паролем, аккаунт существует
    return error.code !== 'auth/user-not-found'
  }
}

// Предзагрузка данных при монтировании
onMounted(async () => {
  if (props.prefillEmail && props.isSwitchMode) {
    isLoading.value = true
    const exists = await checkAccountExists(props.prefillEmail)
    if (!exists) {
      error.value = 'Аккаунт не найден'
    }
    isLoading.value = false
  }
})

watch(() => props.prefillEmail, async (newVal) => {
  if (newVal && props.isSwitchMode) {
    email.value = newVal
    isLoading.value = true
    const exists = await checkAccountExists(newVal)
    if (!exists) {
      error.value = 'Аккаунт не найден'
    }
    isLoading.value = false
  }
}, { immediate: true })

const submit = async () => {
  error.value = ''
  loading.value = true
  
  try {
    let uid, userData = null
    
    if (props.isSwitchMode || isLogin.value) {
      // Вход
      const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value)
      uid = userCredential.user.uid
      
      const userDoc = await getDoc(doc(db, 'accounts', uid))
      if (userDoc.exists()) {
        userData = userDoc.data()
      }
    } else {
      // Регистрация
      const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value)
      uid = userCredential.user.uid
      
      const userName = email.value.split('@')[0]
      userData = {
        email: email.value,
        name: userName,
        role: 'user',
        createdAt: new Date()
      }
      
      await setDoc(doc(db, 'accounts', uid), userData)
    }
    
    emit('account', email.value, uid, password.value, userData)
    emit('close')
  } catch (e) {
    console.error(e)
    if (e.code === 'auth/email-already-in-use') {
      error.value = 'Этот email уже зарегистрирован. Войдите в аккаунт.'
      isLogin.value = true
    } else if (e.code === 'auth/wrong-password') {
      error.value = 'Неверный пароль'
    } else if (e.code === 'auth/user-not-found') {
      error.value = 'Пользователь не найден. Зарегистрируйтесь.'
      isLogin.value = false
    } else {
      error.value = isLogin.value ? 'Неверный email или пароль' : 'Ошибка: ' + e.message
    }
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
/* Стили остаются теми же, что и в предыдущей версии */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Mono:wght@300;400&display=swap');

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.modal {
  font-family: 'DM Mono', monospace;
  background: #0d0d14;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(201, 169, 110, 0.1);
  width: 380px;
  padding: 40px 36px 36px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 18px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.2);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.2s;
  font-family: 'DM Mono', monospace;
}
.close-btn:hover { color: rgba(255,255,255,0.6); }

.modal-header {
  margin-bottom: 32px;
  text-align: center;
}

.logo-icon {
  font-size: 26px;
  color: #c9a96e;
  display: inline-block;
  animation: spinHex 12s linear infinite;
  margin-bottom: 14px;
}

@keyframes spinHex {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

h2 {
  font-family: 'Cormorant Garamond', serif;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #f0ece4;
  text-transform: uppercase;
  margin: 0 0 6px;
}

.subtitle {
  font-size: 11px;
  letter-spacing: 2px;
  color: rgba(255, 255, 255, 0.25);
  text-transform: uppercase;
  margin: 0;
}

.form { display: flex; flex-direction: column; gap: 0; }

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 16px;
}

label {
  font-size: 10px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.3);
}

input {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #f0ece4;
  font-family: 'DM Mono', monospace;
  font-size: 13px;
  padding: 11px 14px;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
  width: 100%;
  box-sizing: border-box;
}

input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

input::placeholder { color: rgba(255,255,255,0.15); }

input:focus {
  border-color: rgba(201, 169, 110, 0.5);
  background: rgba(201, 169, 110, 0.04);
}

.error {
  font-size: 11px;
  color: #e07070;
  letter-spacing: 0.5px;
  margin: 0 0 14px;
  padding: 10px 12px;
  background: rgba(224, 112, 112, 0.08);
  border: 1px solid rgba(224, 112, 112, 0.2);
}

.primary {
  width: 100%;
  background: #c9a96e;
  color: #0a0a0f;
  border: none;
  padding: 13px;
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
  margin-top: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
}

.primary:hover:not(:disabled) {
  background: #d9b97e;
  transform: translateY(-1px);
}

.primary:disabled { opacity: 0.5; cursor: not-allowed; }

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(10,10,15,0.3);
  border-top-color: #0a0a0f;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  color: rgba(255,255,255,0.12);
  font-size: 10px;
  letter-spacing: 2px;
  text-transform: uppercase;
}
.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(255,255,255,0.07);
}
.divider span { color: rgba(255,255,255,0.2); }

.secondary {
  width: 100%;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.35);
  padding: 12px;
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.secondary:hover {
  border-color: rgba(255,255,255,0.25);
  color: rgba(255,255,255,0.6);
}

.fade-slide-enter-active,
.fade-slide-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-16px) scale(0.98);
}
.fade-slide-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}

.err-enter-active, .err-leave-active { transition: all 0.2s ease; }
.err-enter-from { opacity: 0; transform: translateY(-6px); }
.err-leave-to   { opacity: 0; }
</style>