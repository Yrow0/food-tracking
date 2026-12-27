import { FirebaseError } from "firebase/app"
import { createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth"
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from "firebase/firestore"
import { useEffect, useState } from "react"
import { auth, db } from "./firebase"
import { deleteAll } from "./store"

const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "Un compte existe déjà avec cette adresse. Connecte-toi plutôt.",
  "auth/invalid-email": "Cette adresse e-mail n’est pas valable.",
  "auth/invalid-credential": "Adresse e-mail ou mot de passe incorrect.",
  "auth/user-not-found": "Adresse e-mail ou mot de passe incorrect.",
  "auth/wrong-password": "Adresse e-mail ou mot de passe incorrect.",
  "auth/user-disabled": "Ce compte a été désactivé.",
  "auth/weak-password": "Choisis un mot de passe plus long.",
  "auth/too-many-requests": "Trop d’essais. Attends quelques minutes avant de recommencer.",
  "auth/network-request-failed": "Pas de connexion. Vérifie ton réseau, puis réessaie.",
}
export const explain = (e: unknown) =>
  (e instanceof FirebaseError && MESSAGES[e.code]) || (e instanceof Error && !(e instanceof FirebaseError) && e.message) || "Ça n’a pas marché. Réessaie dans un instant."

let leaving = false
/** undefined : pas encore su ; null : personne n'est connecté. */
export function useUid() {
  const [uid, setUid] = useState<string | null>()
  useEffect(() => {
    let before: string | null = null
    return onAuthStateChanged(auth, (user) => {
      if (leaving) return
      // Compte quitté depuis un autre onglet : on repart d'une page vide, sans les données d'avant.
      if (before && before !== user?.uid) return location.reload()
      before = user?.uid ?? null
      setUid(before)
    })
  }, [])
  return uid
}

export const signIn = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password)
export const signUp = (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password)
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email)
export const email = () => auth.currentUser?.email ?? ""

async function forget() {
  await terminate(db)
  await clearIndexedDbPersistence(db).catch(() => { /* un autre onglet est ouvert */ })
  location.hash = ""
  location.reload()
}
export async function leave() {
  const sent = await Promise.race([waitForPendingWrites(db).then(() => true), new Promise<false>((r) => setTimeout(() => r(false), 6000))])
  if (!sent) throw new Error("Tes derniers changements ne sont pas encore envoyés. Reviens en ligne avant de te déconnecter.")
  leaving = true
  await signOut(auth)
  await forget()
}
export async function removeAccount(password: string) {
  if (!navigator.onLine) throw new Error("Reviens en ligne pour supprimer ton compte.")
  const user = auth.currentUser!
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password))
  leaving = true
  try {
    await deleteAll()
    await deleteUser(user)
  } catch (e) { leaving = false; throw e }
  await forget()
}
