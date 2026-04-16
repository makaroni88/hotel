<template>
  <div class="overlay" @click.self="$emit('close')">
    <aside class="cart">
      <h2>Корзина</h2>

      <div v-if="bookings.length" class="list">
        <div v-for="item in bookings" :key="item.id" class="card">
          <div>
            <h3>{{ item.room }}</h3>
            <p>Цена: {{ item.price }} тг.</p>
            <p>С: {{ item.from }} До: {{ item.to }}</p>
          </div>

          <div class="right">
            <button @click="removeBooking(item.id)">×</button>
          </div>
        </div>

        <div class="footer">
          <div>Итого: <strong>{{ total }} тг.</strong></div>
          <button class="order" @click="$emit('close')">Закрыть</button>
        </div>
      </div>

      <p v-else class="empty">Корзина пуста</p>
    </aside>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { auth, db } from '../firebase'
import { collection, getDocs, deleteDoc, doc, query } from 'firebase/firestore'

const bookings = ref([])

const loadBookings = async () => {
  const user = auth.currentUser
  if (!user) return

  // <-- заменили users на accounts
  const q = query(collection(db, "accounts", user.uid, "bookings"))
  const snap = await getDocs(q)
  bookings.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

const removeBooking = async (id) => {
  const user = auth.currentUser
  if (!user) return

  await deleteDoc(doc(db, "accounts", user.uid, "bookings", id)) // <-- тоже accounts
  await loadBookings()
}

const total = computed(() =>
  bookings.value.reduce((sum, i) => sum + i.price, 0)
)

onMounted(loadBookings)
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.3);
  z-index: 100;
  display: flex;
  justify-content: flex-end;
}

.cart {
  width: 380px;
  background: #fff;
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100%;
  box-shadow: -3px 0 10px rgba(0,0,0,.2);
}

h2 {
  margin-bottom: 24px;
  color: #111827;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

.card {
  border: 1px solid #e5e7eb;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  background: #f9f9f9;
}

.card h3 {
  font-size: 15px;
  color: #111827;
}

.card p {
  font-size: 13px;
  color: #6b7280;
  margin: 2px 0;
}

.right button {
  border: none;
  background: none;
  font-size: 18px;
  cursor: pointer;
  color: #e11d48;
}

.footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order {
  background: #111827;
  color: white;
  border: none;
  padding: 10px 18px;
  cursor: pointer;
}

.empty {
  color: #6b7280;
  text-align: center;
  margin-top: 50px;
}


.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.slide-down-enter-to,
.slide-down-leave-from {
  opacity: 1;
  transform: translateX(0);
}
</style>