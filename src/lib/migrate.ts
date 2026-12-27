import { collection, doc, getDocFromCache, getDocFromServer, getDocs, serverTimestamp, writeBatch, type DocumentReference } from "firebase/firestore"
import { db } from "./firebase"
import { profileRef, ref, toProfile, toRow } from "./schema"
import type { Col, Collections, Settings } from "./types"

/* Première structure : tout était rangé sous users/{uid}/{collection}. */
const TABLES = ["recipes", "items", "plan"] as const
const OLD: Col[] = [...TABLES, "settings"]
const old = (uid: string, c: Col) => collection(db, "users", uid, c)
export const oldRefs = async (uid: string): Promise<DocumentReference[]> =>
  (await Promise.all(OLD.map((c) => getDocs(old(uid, c))))).flatMap((s) => s.docs.map((d) => d.ref))

/** Recopie une seule fois les données de la première structure. Les originaux restent en place.
    Le profil est écrit en dernier : tant qu'il manque, une copie interrompue recommence. */
export async function migrate(uid: string) {
  const profile = profileRef(uid)
  if (await getDocFromCache(profile).then((d) => d.exists(), () => false)) return
  if ((await getDocFromServer(profile)).exists()) return
  const settings = await getDocs(old(uid, "settings"))
  const rows: [DocumentReference, object][] = []
  for (const c of TABLES)
    for (const d of (await getDocs(old(uid, c))).docs) rows.push([ref(uid, c, d.id), toRow(uid, c, d.id, d.data() as Collections[typeof c])])
  if (!rows.length && settings.empty) return
  for (let i = 0; i < rows.length; i += 400) {
    const batch = writeBatch(db)
    for (const [r, data] of rows.slice(i, i + 400)) batch.set(r, data)
    await batch.commit()
  }
  const batch = writeBatch(db), fields = Object.assign({}, ...settings.docs.map((d) => toProfile(d.id, d.data() as Settings))) as object
  batch.set(doc(db, profile.path), { ...fields, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true })
  await batch.commit()
}
