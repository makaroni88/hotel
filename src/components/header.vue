<template>
  <header class="header">
    <div class="container">
      <div class="logo">HOTEL</div>

      <nav :class="['nav', { open: menuOpen }]">
        <a href="#rooms" @click="emitChange('rooms')">Номера</a>
        <a href="#services" @click="emitChange('services')">Услуги</a>

        <!-- КНОПКА АДМИНА -->
        <button v-if="role === 'admin'" @click="$emit('change', 'admin')">
          Admin
        </button>
        <a @click="$emit('cart')">Корзина</a>

        <a v-if="!userEmail" @click="$emit('login')">ВХОД</a>
        <span v-else class="user-email">{{ userEmail }}</span>
        <a v-if="userEmail" @click="$emit('logout')">ВЫХОД</a>
      </nav>

      <button class="burger" @click="menuOpen = !menuOpen">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'

const menuOpen = ref(false)

defineProps({
  userEmail: String,
  role: String
})

const emit = defineEmits(['change', 'cart', 'login'])

const emitChange = (block) => {
  emit('change', block)
  menuOpen.value = false
}
</script>

<style scoped>
span {
  color: #000;
}

.header {
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 20px;

  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 3px;
  color: #111827;
}

.nav {
  display: flex;
  gap: 28px;
}

.nav a {
  font-size: 14px;
  color: #374151;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.nav a:hover {
  color: #000;
}

.nav button {
  font-size: 14px;
  background: none;
  border: none;
  cursor: pointer;
  text-transform: uppercase;
}

.burger {
  display: none;
  flex-direction: column;
  gap: 4px;
  background: none;
  border: none;
  cursor: pointer;
}

.burger span {
  width: 22px;
  height: 2px;
  background: #111827;
}

@media (max-width: 900px) {
  .nav {
    position: absolute;
    top: 64px;
    left: 0;
    right: 0;
    background: #ffffff;
    flex-direction: column;
    gap: 20px;
    padding: 24px;
    border-bottom: 1px solid #e5e7eb;
    display: none;
  }

  .nav.open {
    display: flex;
  }

  .burger {
    display: flex;
  }
}
</style>