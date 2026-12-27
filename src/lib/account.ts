import { FirebaseError } from "firebase/app"
import { createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth"
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from "firebase/firestore"
import { useEffect, useState } from "react"
import { auth, db } from "./firebase"
import { deleteAll } from "./store"

const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "Un compte existe déjà avec cette adresse. Connecte-toi plutôt, ou continue avec Google si tu l’as créé ainsi.",
  "auth/invalid-email": "Cette adresse e-mail n’est pas valable.",
  "auth/invalid-credential": "Adresse e-mail ou mot de passe incorrect.",
  "auth/user-not-found": "Adresse e-mail ou mot de passe incorrect.",
  "auth/wrong-password": "Adresse e-mail ou mot de passe incorrect.",
  "auth/user-disabled": "Ce compte a été désactivé.",
  "auth/weak-password": "Choisis un mot de passe plus long.",
  "auth/too-many-requests": "Trop d’essais. Attends quelques minutes avant de recommencer.",
  "auth/popup-blocked": "Ton navigateur a bloqué la fenêtre de Google. Autorise-la, puis réessaie.",
  "auth/popup-closed-by-user": "La fenêtre de Google a été fermée avant la fin.",
  "auth/cancelled-popup-request": "",
  "auth/user-mismatch": "Choisis le compte Google avec lequel tu es connecté ici.",
  "auth/operation-not-allowed": "Cette façon de se connecter n’est pas encore activée.",
  "auth/unauthorized-domain": "La connexion avec Google n’est pas encore autorisée sur cette adresse.",
  "auth/network-request-failed": "Pas de connexion. Vérifie ton réseau, puis réessaie.",
}
export const explain = (e: unknown) =>
  (e instanceof FirebaseError ? MESSAGES[e.code] : undefined) ?? (e instanceof Error && !(e instanceof FirebaseError) ? e.message : "Ça n’a pas marché. Réessaie dans un instant.")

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
function google() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })
  return provider
}
/** Crée le compte à la première connexion. À appeler directement au clic, sinon la fenêtre est bloquée. */
export const signInGoogle = () => signInWithPopup(auth, google())
export const hasPassword = () => !!auth.currentUser?.providerData.some((p) => p.providerId === EmailAuthProvider.PROVIDER_ID)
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
/** Sans mot de passe, la personne confirme avec Google. */
export async function removeAccount(password: string) {
  if (!navigator.onLine) throw new Error("Reviens en ligne pour supprimer ton compte.")
  const user = auth.currentUser!
  if (hasPassword()) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password))
  else await reauthenticateWithPopup(user, google())
  leaving = true
  try {
    await deleteAll()
    await deleteUser(user)
  } catch (e) { leaving = false; throw e }
  await forget()
}
