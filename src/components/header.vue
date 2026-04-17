<template>
  <header class="header">
    <div class="container">

      <!-- LOGO LEFT -->
      <div class="logo">
        <span class="logo-icon">⬡</span>
        <span class="logo-text">APEXCHAT</span>
      </div>

      <!-- ACCOUNT SWITCHER CENTER -->
      <div class="account-switcher">
        <!-- Существующие аккаунты (кружки с аватарками) -->
        <div
          v-for="(acc, i) in accounts"
          :key="acc.email"
          :class="['account-bubble', { active: acc.email === activeAccountEmail }]"
          :style="{ '--accent': acc.color }"
          @click="switchAccount(acc)"
          :title="acc.email"
        >
          <span class="bubble-initial">{{ acc.initial }}</span>
          <span class="bubble-dot"></span>
        </div>

        <!-- ADD ACCOUNT (+) -->
        <button
          class="account-bubble add-bubble"
          @click="$emit('login')"
          title="Добавить аккаунт"
        >
          <span class="add-icon">+</span>
        </button>
      </div>

      <!-- RIGHT ACTIONS -->
      <nav :class="['nav', { open: menuOpen }]">
        <a href="#" @click.prevent="emitChange('global')">Global</a>
        <button v-if="role === 'admin'" @click="emitChange('admin')">Admin</button>
        <button v-if="activeAccountEmail" @click="handleLogout" class="logout-link">Выйти</button>
      </nav>

      <button class="burger" @click="menuOpen = !menuOpen">
        <span></span><span></span><span></span>
      </button>

    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'

const menuOpen = ref(false)

const props = defineProps({
  accounts: {
    type: Array,
    default: () => []
    // Each: { email: String, initial: String, color: String }
  },
  activeAccountEmail: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['change', 'cart', 'login', 'logout', 'switch'])

const switchAccount = (account) => {
  if (account.email === props.activeAccountEmail) return
  emit('switch', account)
}

const handleLogout = () => {
  emit('logout')
  menuOpen.value = false
}

const emitChange = (block) => {
  emit('change', block)
  menuOpen.value = false
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Mono:wght@300;400&display=swap');

.header {
  background: #0a0a0f;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-family: 'DM Mono', monospace;
  position: relative;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 28px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

/* ─── LOGO ─── */
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  text-decoration: none;
  cursor: default;
}

.logo-icon {
  font-size: 22px;
  color: #c9a96e;
  line-height: 1;
  animation: spinHex 12s linear infinite;
  display: inline-block;
}

@keyframes spinHex {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.logo-text {
  font-family: 'Cormorant Garamond', serif;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 5px;
  color: #f0ece4;
  text-transform: uppercase;
}

/* ACCOUNT SWITCHER */
.account-switcher {
  display: flex;
  align-items: center;
  gap: 10px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.account-bubble {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 2px solid rgba(255,255,255,0.1);
  background: #16161f;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  outline: none;
}

.account-bubble:hover {
  transform: translateY(-3px) scale(1.08);
  border-color: var(--accent, rgba(201, 169, 110, 0.6));
  box-shadow: 0 6px 20px rgba(0,0,0,0.5), 0 0 0 1px var(--accent, rgba(201,169,110,0.3));
}

.account-bubble.active {
  border-color: var(--accent, #c9a96e);
  background: rgba(255,255,255,0.05);
  box-shadow:
    0 0 0 3px rgba(0,0,0,0.8),
    0 0 0 4px var(--accent, #c9a96e),
    0 6px 20px rgba(0,0,0,0.4);
}

.bubble-initial {
  font-family: 'Cormorant Garamond', serif;
  font-size: 16px;
  font-weight: 600;
  color: var(--accent, #c9a96e);
  letter-spacing: 0;
  user-select: none;
}

.bubble-dot {
  position: absolute;
  bottom: 1px;
  right: 1px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent, #c9a96e);
  border: 2px solid #0a0a0f;
}

/* ADD bubble */
.add-bubble {
  --accent: rgba(255,255,255,0.25);
  border-style: dashed;
  border-color: rgba(255,255,255,0.15);
  background: transparent;
}

.add-bubble:hover {
  border-color: rgba(255,255,255,0.4);
  background: rgba(255,255,255,0.04);
}

.add-icon {
  font-size: 20px;
  color: rgba(255,255,255,0.3);
  line-height: 1;
  transition: color 0.2s;
  user-select: none;
}

.add-bubble:hover .add-icon {
  color: rgba(255,255,255,0.7);
}

/* ─── NAV RIGHT ─── */
.nav {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}

.nav a,
.nav button {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  color: rgba(240, 236, 228, 0.5);
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s;
}

.nav a:hover,
.nav button:hover {
  color: #f0ece4;
}

.cart-link {
  display: flex;
  align-items: center;
  gap: 6px;
}

.cart-icon {
  font-size: 14px;
}

.logout-link {
  color: rgba(201, 100, 100, 0.5) !important;
}

.logout-link:hover {
  color: #e07070 !important;
}

/* ─── BURGER ─── */
.burger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.burger span {
  width: 22px;
  height: 1.5px;
  background: rgba(240, 236, 228, 0.7);
  display: block;
  transition: background 0.2s;
}

.burger:hover span {
  background: #f0ece4;
}

/* ─── RESPONSIVE ─── */
@media (max-width: 900px) {
  .nav {
    position: absolute;
    top: 68px;
    left: 0; right: 0;
    background: #0d0d14;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 28px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
    display: none;
    z-index: 100;
  }

  .nav.open {
    display: flex;
  }

  .burger {
    display: flex;
  }

  .account-switcher {
    position: static;
    transform: none;
  }

  .container {
    flex-wrap: wrap;
    height: auto;
    padding: 14px 20px;
  }
}
</style>