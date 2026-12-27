import { initializeApp } from "firebase/app"
import { connectAuthEmulator, getAuth } from "firebase/auth"
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore"
import { firebaseConfig } from "@/firebase-config"

/* VITE_EMULATOR=1 : essais sur la machine, sans toucher au vrai projet. */
const emulator = import.meta.env.VITE_EMULATOR === "1"
export const configured = emulator || !!firebaseConfig.apiKey

const app = initializeApp(emulator ? { apiKey: "demo", authDomain: "demo-courses.firebaseapp.com", projectId: "demo-courses" } : configured ? firebaseConfig : { apiKey: "absent", projectId: "absent" })
export const auth = getAuth(app)
auth.languageCode = "fr"
/* Le cache garde les données et les écritures en attente sur l'appareil, même si la page est fermée. */
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
if (emulator) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
  connectFirestoreEmulator(db, "127.0.0.1", 8080)
}
