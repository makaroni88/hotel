<template>
  <div class="chat-container">
    <!-- Header чата -->
    <div class="chat-header">
      <div class="chat-header-left">
        <span class="hash-icon">#</span>
        <h3>global-chat</h3>
        <span class="topic">общий чат для всех участников</span>
      </div>
      <div class="chat-header-right">
        <span class="member-count">
          <span class="dot"></span>
          {{ memberCount }} участников
        </span>
      </div>
    </div>

    <!-- Сообщения -->
    <div class="messages-container" ref="messagesContainer">
      <div v-if="loading" class="loading-messages">
        <div class="loading-spinner"></div>
        <span>Загрузка сообщений...</span>
      </div>

      <div v-else-if="messages.length === 0" class="empty-chat">
        <div class="empty-icon">💬</div>
        <p>Сообщений пока нет</p>
        <span>Станьте первым, кто напишет в чат!</span>
      </div>

      <div v-else class="messages-list">
        <div 
          v-for="msg in messages" 
          :key="msg.id" 
          class="message"
          :class="{ 'is-own': msg.userId === currentUserId }"
        >
          <!-- Аватарка -->
          <div 
            class="message-avatar"
            :style="{ '--accent': getUserColor(msg.userEmail) }"
          >
            <span class="avatar-initial">{{ getUserInitial(msg.userEmail) }}</span>
          </div>

          <!-- Контент сообщения -->
          <div class="message-content">
            <div class="message-header">
              <span class="username">{{ getUserName(msg.userEmail) }}</span>
              <span class="timestamp">{{ formatTime(msg.createdAt) }}</span>
            </div>
            <div class="message-text">{{ msg.text }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Input для отправки -->
    <div class="chat-input-container">
      <div class="chat-input-wrapper">
        <textarea
          v-model="newMessage"
          @keydown.enter.prevent="sendMessage"
          @keydown.enter.shift.exact="addNewLine"
          placeholder="Написать сообщение..."
          rows="1"
          class="chat-input"
          ref="messageInput"
        ></textarea>
        <button 
          @click="sendMessage" 
          :disabled="!newMessage.trim() || sending"
          class="send-button"
        >
          <svg v-if="!sending" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div v-else class="button-spinner"></div>
        </button>
      </div>
      <div class="input-hint">
        <span>↵ Enter — отправить</span>
        <span>⇧ Enter — новая строка</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { db, auth } from '../firebase'
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  addDoc, 
  onSnapshot,
  doc,
  getDoc
} from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

const messages = ref([])
const newMessage = ref('')
const loading = ref(true)
const sending = ref(false)
const messagesContainer = ref(null)
const messageInput = ref(null)
const currentUserId = ref(null)
const currentUserEmail = ref(null)
const usersCache = ref(new Map()) // Кеш пользователей

// Подписка на сообщения
let unsubscribeMessages = null

// Отправка сообщения
const sendMessage = async () => {
  const text = newMessage.value.trim()
  if (!text || sending.value || !currentUserId.value) return

  sending.value = true
  
  try {
    await addDoc(collection(db, 'messages'), {
      text: text,
      userId: currentUserId.value,
      userEmail: currentUserEmail.value,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    
    newMessage.value = ''
    
    // Автоскролл вниз после отправки
    await nextTick()
    scrollToBottom()
    
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error)
  } finally {
    sending.value = false
  }
}

// Добавление новой строки при Shift+Enter
const addNewLine = (event) => {
  const textarea = event.target
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  newMessage.value = newMessage.value.substring(0, start) + '\n' + newMessage.value.substring(end)
  
  nextTick(() => {
    textarea.selectionStart = textarea.selectionEnd = start + 1
  })
}

// Форматирование времени
const formatTime = (timestamp) => {
  if (!timestamp) return '--:--'
  
  let date
  if (timestamp.toDate) {
    date = timestamp.toDate()
  } else if (timestamp instanceof Date) {
    date = timestamp
  } else {
    date = new Date(timestamp)
  }
  
  return date.toLocaleTimeString('ru-RU', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// Получение инициала пользователя
const getUserInitial = (email) => {
  if (!email) return '?'
  return email.charAt(0).toUpperCase()
}

// Получение цвета пользователя на основе email
const getUserColor = (email) => {
  if (!email) return '#c9a96e'
  const hue = (email.length * 97) % 360
  return `hsl(${hue}, 55%, 55%)`
}

// Получение имени пользователя из кеша
const getUserName = (email) => {
  if (!email) return 'Unknown'
  return email.split('@')[0]
}

// Скролл вниз
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Автоскролл при новых сообщениях
const scrollToBottomIfNeeded = () => {
  if (!messagesContainer.value) return
  
  const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value
  const isNearBottom = scrollHeight - scrollTop - clientHeight < 100
  
  if (isNearBottom) {
    scrollToBottom()
  }
}

// Загрузка сообщений из Firestore
const loadMessages = () => {
  const q = query(
    collection(db, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100) // Ограничиваем последними 100 сообщениями
  )
  
  unsubscribeMessages = onSnapshot(q, (snapshot) => {
    const newMessages = []
    snapshot.forEach((doc) => {
      newMessages.push({
        id: doc.id,
        ...doc.data()
      })
    })
    
    messages.value = newMessages
    loading.value = false
    
    // Скролл вниз после загрузки
    nextTick(() => {
      scrollToBottom()
    })
  }, (error) => {
    console.error('Ошибка загрузки сообщений:', error)
    loading.value = false
  })
}

// Следим за новыми сообщениями для автоскролла
watch(messages, () => {
  nextTick(() => {
    scrollToBottomIfNeeded()
  })
}, { deep: true })

// Инициализация
onMounted(() => {
  // Получаем текущего пользователя
  onAuthStateChanged(auth, (user) => {
    if (user) {
      currentUserId.value = user.uid
      currentUserEmail.value = user.email
      loadMessages()
    } else {
      currentUserId.value = null
      currentUserEmail.value = null
      messages.value = []
      loading.value = false
    }
  })
  
  // Фокус на поле ввода при загрузке
  setTimeout(() => {
    if (messageInput.value) {
      messageInput.value.focus()
    }
  }, 100)
})

// Очистка подписки при размонтировании
onUnmounted(() => {
  if (unsubscribeMessages) {
    unsubscribeMessages()
  }
})

// Количество участников (уникальные пользователи в сообщениях)
const memberCount = ref(0)

watch(messages, () => {
  const uniqueUsers = new Set(messages.value.map(m => m.userEmail))
  memberCount.value = uniqueUsers.size
}, { immediate: true })
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Mono:wght@300;400&display=swap');

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0a0a0f;
  border-radius: 12px;
  overflow: hidden;
  font-family: 'DM Mono', monospace;
}

/* Header чата */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: #0d0d14;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.chat-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hash-icon {
  font-size: 24px;
  color: #c9a96e;
  font-weight: 600;
}

.chat-header-left h3 {
  font-family: 'Cormorant Garamond', serif;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #f0ece4;
  text-transform: uppercase;
  margin: 0;
}

.topic {
  font-size: 11px;
  color: rgba(240, 236, 228, 0.3);
  letter-spacing: 1px;
  padding-left: 12px;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}

.chat-header-right {
  display: flex;
  align-items: center;
}

.member-count {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: rgba(240, 236, 228, 0.4);
  letter-spacing: 1px;
}

.dot {
  width: 8px;
  height: 8px;
  background: #4ade80;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* Контейнер сообщений */
.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px;
  scroll-behavior: smooth;
}

/* Стилизация скроллбара */
.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.03);
}

.messages-container::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Сообщения */
.messages-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  gap: 16px;
  animation: fadeInUp 0.3s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #16161f;
  border: 1px solid var(--accent, rgba(201, 169, 110, 0.3));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}

.message-avatar:hover {
  transform: scale(1.05);
  border-color: var(--accent, #c9a96e);
}

.avatar-initial {
  font-family: 'Cormorant Garamond', serif;
  font-size: 16px;
  font-weight: 600;
  color: var(--accent, #c9a96e);
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.username {
  font-size: 14px;
  font-weight: 600;
  color: #f0ece4;
  letter-spacing: 0.5px;
}

.timestamp {
  font-size: 10px;
  color: rgba(240, 236, 228, 0.25);
  letter-spacing: 0.5px;
}

.message-text {
  font-size: 13px;
  color: rgba(240, 236, 228, 0.9);
  line-height: 1.5;
  word-wrap: break-word;
  white-space: pre-wrap;
}

/* Свои сообщения (можно добавить стиль) */
.message.is-own .message-avatar {
  border-color: #c9a96e;
  box-shadow: 0 0 0 2px rgba(201, 169, 110, 0.1);
}

/* Пустое состояние */
.empty-chat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 20px;
  color: rgba(240, 236, 228, 0.3);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-chat p {
  font-size: 14px;
  margin-bottom: 8px;
  color: rgba(240, 236, 228, 0.5);
}

.empty-chat span {
  font-size: 11px;
  letter-spacing: 1px;
}

/* Загрузка */
.loading-messages {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px 20px;
  color: rgba(240, 236, 228, 0.4);
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 2px solid rgba(201, 169, 110, 0.2);
  border-top-color: #c9a96e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Input чата */
.chat-input-container {
  padding: 16px 20px 20px;
  background: #0d0d14;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.chat-input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 8px 12px;
  transition: all 0.2s;
}

.chat-input-wrapper:focus-within {
  border-color: rgba(201, 169, 110, 0.5);
  background: rgba(201, 169, 110, 0.02);
}

.chat-input {
  flex: 1;
  background: transparent;
  border: none;
  color: #f0ece4;
  font-family: 'DM Mono', monospace;
  font-size: 13px;
  line-height: 1.5;
  resize: none;
  outline: none;
  max-height: 120px;
  padding: 4px 0;
}

.chat-input::placeholder {
  color: rgba(240, 236, 228, 0.2);
}

.send-button {
  background: #c9a96e;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
  color: #0a0a0f;
}

.send-button:hover:not(:disabled) {
  background: #d9b97e;
  transform: translateY(-1px);
}

.send-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.button-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(10, 10, 15, 0.3);
  border-top-color: #0a0a0f;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

.input-hint {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 8px;
  font-size: 9px;
  color: rgba(240, 236, 228, 0.2);
  letter-spacing: 0.5px;
}

.input-hint span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Адаптив */
@media (max-width: 768px) {
  .chat-header {
    padding: 16px;
  }
  
  .chat-header-left h3 {
    font-size: 16px;
  }
  
  .topic {
    display: none;
  }
  
  .messages-container {
    padding: 16px 12px;
  }
  
  .message {
    gap: 12px;
  }
  
  .message-avatar {
    width: 32px;
    height: 32px;
  }
  
  .avatar-initial {
    font-size: 13px;
  }
  
  .username {
    font-size: 12px;
  }
  
  .message-text {
    font-size: 12px;
  }
  
  .chat-input-container {
    padding: 12px 16px 16px;
  }
  
  .input-hint {
    display: none;
  }
}
</style>