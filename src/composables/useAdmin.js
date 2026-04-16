import { ref } from "vue"
import { auth, db } from "../firebase"
import { doc, getDoc } from "firebase/firestore"

export const isAdmin = ref(false)

export const checkAdmin = async () => {

  const user = auth.currentUser
  if (!user) return

  const snap = await getDoc(doc(db, "accounts", user.uid))

  if (snap.exists()) {
    isAdmin.value = snap.data().role === "admin"
  }

}