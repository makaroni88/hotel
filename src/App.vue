<script setup>
import { ref, onMounted } from 'vue'

import Header_main from './components/header.vue'
import Rooms from './components/rooms.vue'
import Services from './components/services.vue'
import LoginMenu from './components/login.vue'
import CartSidebar from './components/basket.vue'
import Admin from './components/admin.vue'

import { auth, db } from './firebase'
import { doc, getDoc } from "firebase/firestore"
import { onAuthStateChanged, signOut } from "firebase/auth"

const userEmail = ref('')
const role = ref('')
const page = ref('rooms')

const cartOpen = ref(false)
const loginOpen = ref(false)


const loadRole = async (uid) => {
  const snap = await getDoc(doc(db, "accounts", uid))
  if (snap.exists()) {
    role.value = snap.data().role || ''
  }
}


onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      userEmail.value = user.email
      await loadRole(user.uid)

      // если роль admin, сразу переключаем страницу на админку
      if (role.value === 'admin' && page.value !== 'admin') {
        page.value = 'rooms' 
      }

    } else {
      userEmail.value = ''
      role.value = ''
      if (page.value === 'admin') page.value = 'rooms' 
    }
  })
})

function changePage(name) {
  if (name === 'admin' && role.value !== 'admin') return
  page.value = name
}

function handleAccount(email) {
  userEmail.value = email
  loginOpen.value = false
}

function logout() {
  signOut(auth)
  page.value = 'rooms' // при выходе на rooms
}
</script>

<template>
  <Header_main
    :userEmail="userEmail"
    :role="role"
    @change="changePage"
    @cart="cartOpen = true"
    @login="loginOpen = true"
    @logout="logout"
  />

  
  <transition name="fade-slide">
    <LoginMenu
      v-if="loginOpen"
      @close="loginOpen = false"
      @account="handleAccount"
    />
  </transition>

  
  <Rooms v-if="page === 'rooms'" />
  <Services v-if="page === 'services'" />
  <Admin v-if="page === 'admin' && role === 'admin'" />

 
  <transition name="slide-down">
    <CartSidebar
      v-if="cartOpen"
      @close="cartOpen = false"
    />
  </transition>
</template>

<style>

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>