<template>
    <div class="overlay" @click.self="$emit('close')">
        <transition name="fade-slide">
            <div class="modal">
                <h2>Вход</h2>

                <input v-model="email" placeholder="Email" />
                <input v-model="password" type="password" placeholder="Пароль" />

                <button @click="login" class="primary">Войти</button>
                <p v-if="error">{{ error }}</p>


                <span class="divider">или</span>

                <button @click="register" class="secondary">Регистрация</button>
            </div>
        </transition>
    </div>
</template>

<script setup>

import { db } from '../firebase'
import { doc, setDoc } from "firebase/firestore"

import { createUserWithEmailAndPassword } from 'firebase/auth'

import { ref } from 'vue'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

const email = ref('')
const password = ref('')
const error = ref('')

const emit = defineEmits(['close', 'account'])

const login = async () => {
    try {
        await signInWithEmailAndPassword(auth, email.value, password.value)
        error.value = ''
        emit('account', email.value)  // отправляем email родителю
        emit('close')                
    } catch (e) {
        error.value = 'Неверный email или пароль'
    }
}


const register = async () => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email.value,
      password.value
    )

    const user = userCredential.user

    // Сохраняем в Firestore
    await setDoc(doc(db, "accounts", user.uid), {
      email: email.value,
      name: email.value.split("@")[0],
      role: "user",
      createdAt: new Date()
    })

    alert('Аккаунт создан')
    emit('account', email.value)  
    emit('close')

  } catch (e) {
    console.error(e)
    error.value = 'Ошибка регистрации: ' + e.message
  }
}



</script>

<style scoped>
/* фон */

p {
    color: black;
}

.overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, .3);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
}


.modal {
    background: #ffffff;
    width: 360px;
    padding: 32px;
    border: 1px solid #e5e7eb;
}


h2 {
    color: black;
    margin-bottom: 24px;
}

input {
    width: 100%;
    padding: 10px 12px;
    margin-bottom: 14px;
    border: 1px solid #e5e7eb;
}

input:focus {
    outline: none;
    border-color: #111827;
}

.primary {
    width: 100%;
    background: #111827;
    color: #ffffff;
    border: none;
    padding: 12px;
    cursor: pointer;
}

.secondary {
    width: 100%;
    background: transparent;
    border: 1px solid #111827;
    padding: 12px;
    cursor: pointer;
}

.divider {
    display: block;
    text-align: center;
    margin: 16px 0;
    color: #6b7280;
    font-size: 13px;
}


.fade-slide-enter-active,
.fade-slide-leave-active {
    transition: all .3s ease;
}

.fade-slide-enter-from {
    opacity: 0;
    transform: translateY(-20px);
}

.fade-slide-enter-to {
    opacity: 1;
    transform: translateY(0);
}

.fade-slide-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}
</style>