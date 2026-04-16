<template>
  <div class="admin">

    <!-- Сайдбар -->
    <div class="sidebar">
      <h3>Меню</h3>
      <div class="menu-item" :class="{active: tab==='users'}" @click="tab='users'">Пользователи</div>
      <div class="menu-item" :class="{active: tab==='rooms'}" @click="tab='rooms'">Комнаты</div>
    </div>

    <!-- Контент -->
    <div class="content">

      <!-- Пользователи -->
      <div v-if="tab==='users'">
        <h3>Users</h3>
        <div v-for="user in users" :key="user.id" class="user" @click="openUser(user)">
          {{ user.email }}
        </div>

        <div v-if="selectedUser">
          <h4>Cart: {{ selectedUser.email }}</h4>
          <div class="add">
            <input v-model="newRoom" placeholder="Room"/>
            <input v-model="newPrice" placeholder="Price"/>
            <button @click="addBooking">Добавить</button>
          </div>

          <div v-for="booking in bookings" :key="booking.id" class="card">
            <p>Room: {{ booking.room }}</p>
            <input v-model="booking.price"/>
            <button @click="updatePrice(booking)">Сохранить</button>
            <button @click="deleteBooking(booking)">Удалить</button>
          </div>
        </div>
      </div>

      <!-- Комнаты -->
      <div v-if="tab==='rooms'">
        <h3>Rooms</h3>
        <div class="add">
          <input v-model="newRoomName" placeholder="Название комнаты"/>
          <input v-model="newRoomPrice" placeholder="Цена"/>
          <button @click="addRoom">Добавить комнату</button>
        </div>

        <div v-for="room in rooms" :key="room.id" class="card">
          <p>{{ room.name }} — {{ room.price }} тг.</p>
          <input v-model="room.name"/>
          <input v-model="room.price" type="number"/>
          <button @click="updateRoom(room)">Сохранить</button>
          <button @click="deleteRoom(room)">Удалить</button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { auth, db } from "../firebase"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"

const tab = ref('users')
const isAdmin = ref(false)

// --- Проверка админа ---
onMounted(async () => {
  const user = auth.currentUser
  if (user) {
    const tokenResult = await user.getIdTokenResult()
    isAdmin.value = !!tokenResult.claims.admin
  }
})

// ---- Пользователи ----
const users = ref([])
const bookings = ref([])
const selectedUser = ref(null)
const newRoom = ref("")
const newPrice = ref("")

const loadUsers = async () => {
  const snap = await getDocs(collection(db,"accounts"))
  users.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

const openUser = async(user)=>{
  selectedUser.value = user
  const snap = await getDocs(collection(db,"accounts",user.id,"bookings"))
  bookings.value = snap.docs.map(d=>({ id:d.id, ...d.data() }))
}

const addBooking = async()=>{
  if(!newRoom.value || !newPrice.value) return
  await addDoc(collection(db,"accounts",selectedUser.value.id,"bookings"), {
    room: newRoom.value,
    price: Number(newPrice.value),
    from:"-",
    to:"-"
  })
  newRoom.value=""; newPrice.value=""
  openUser(selectedUser.value)
}

const updatePrice = async(booking)=>{
  await updateDoc(doc(db,"accounts",selectedUser.value.id,"bookings",booking.id), {
    price: booking.price
  })
}

const deleteBooking = async(booking)=>{
  await deleteDoc(doc(db,"accounts",selectedUser.value.id,"bookings",booking.id))
  openUser(selectedUser.value)
}

// ---- Комнаты ----
const rooms = ref([])
const newRoomName = ref("")
const newRoomPrice = ref("")

const loadRooms = async () => {
  const snap = await getDocs(collection(db,"rooms"))
  rooms.value = snap.docs.map(d=>({ id:d.id, ...d.data() }))
}

const addRoom = async()=>{
  if(!newRoomName.value || !newRoomPrice.value) return
  await addDoc(collection(db,"rooms"), { name:newRoomName.value, price:Number(newRoomPrice.value) })
  newRoomName.value=""; newRoomPrice.value=""
  loadRooms()
}

const updateRoom = async(room)=>{
  await updateDoc(doc(db,"rooms",room.id), { name:room.name, price:Number(room.price) })
}

const deleteRoom = async(room)=>{
  await deleteDoc(doc(db,"rooms",room.id))
  loadRooms()
}

// ---- Загрузка данных ----
onMounted(()=>{
  loadUsers()
  loadRooms()
})
</script>

<style scoped>
.admin{ display:flex; height:80vh; }
.sidebar{ width:200px; border-right:1px solid #ddd; padding:20px; }
.menu-item{ padding:10px; cursor:pointer; border-bottom:1px solid #eee; }
.menu-item.active{ background:#f0f0f0; font-weight:600; }
.content{ flex:1; padding:30px; }
.card{ border:1px solid #ddd; padding:15px; margin-bottom:10px; }
.add{ margin-bottom:20px; }
input{ padding:6px; margin-right:10px; }
button{ padding:6px 10px; margin-right:6px; cursor:pointer; }
.user{ padding:10px; border-bottom:1px solid #eee; cursor:pointer; }
.user:hover{ background:#f5f5f5; }
</style>