<template>
  <section class="rooms">
    <h2 class="title" style="color: white;">Номера</h2>

    <!-- Показываем массив для дебага -->
    

    <div v-if="rooms.length === 0" class="empty">Нет доступных номеров</div>

    <div class="grid">
      <div v-for="room in rooms" :key="room.id" class="card">
        <div class="image-placeholder">
          NO IMAGE
        </div>

        <div class="info">
          <h3>{{ room.name || 'Без названия' }}</h3>
          <p>{{ room.desc || 'Описание отсутствует' }}</p>

          <div class="bottom">
            <span class="price">от {{ room.price || 0 }} тг.</span>
            <button class="btn" @click="bookRoom(room)">
              Забронировать
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { collection, getDocs, addDoc } from "firebase/firestore"
import { auth, db } from "../firebase"

const rooms = ref([])

const loadRooms = async () => {
  try {
    const snap = await getDocs(collection(db, "rooms"))
    console.log("Документы rooms:", snap.docs.map(d => d.data()))

    rooms.value = snap.docs.map(d => ({
      id: d.id,
      name: d.data().name || '',
      desk: d.data().desk || '',
      desc: d.data().desc || '',
      price: d.data().price || 0
    }))

    console.log("rooms.value после загрузки:", rooms.value)
  } catch (e) {
    console.error("Ошибка загрузки комнат:", e)
  }
}

const bookRoom = async (room) => {
  const user = auth.currentUser
  if (!user) {
    alert("Сначала войдите в аккаунт")
    return
  }

  try {
    await addDoc(collection(db, "accounts", user.uid, "bookings"), {
      room: room.name,
      price: room.price,
      bookedAt: new Date(),
      from: "2026-03-10",
      to: "2026-03-15"
    })
    alert(`Номер "${room.name}" добавлен в корзину`)
  } catch (e) {
    console.error(e)
    alert("Ошибка при бронировании")
  }
}

onMounted(loadRooms)
</script>

<style scoped>
.rooms {
  max-width: 1200px;
  margin: 60px auto;
  padding: 0 20px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 40px;
  color: #111827;
}

.empty {
  text-align: center;
  color: #6b7280;
  margin-bottom: 20px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  transition: border-color .2s;
}

.card:hover {
  border-color: #111827;
}

.image-placeholder {
  height: 160px;
  border: 1px dashed #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 12px;
  letter-spacing: 2px;
  margin-bottom: 20px;
}

.info h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.info p {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
}

.bottom {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.price {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.btn {
  background: transparent;
  border: 1px solid #111827;
  padding: 8px 14px;
  font-size: 13px;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.btn:hover {
  background: #111827;
  color: #ffffff;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

</style>