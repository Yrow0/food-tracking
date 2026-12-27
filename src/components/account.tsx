import { useState, type ChangeEvent, type FormEvent } from "react"
import { DownloadIcon, LogOutIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { toast } from "sonner"
import { Hero } from "@/components/pixel"
import { ResponsiveSheet } from "@/components/responsive-sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { email as myEmail, explain, hasPassword, leave, removeAccount, resetPassword, signIn, signInGoogle, signUp } from "@/lib/account"
import { exportAll, importAll } from "@/lib/store"

const MIN = 8
type Mode = "in" | "up" | "reset"
const TITLE: Record<Mode, string> = { in: "Connexion", up: "Créer un compte", reset: "Mot de passe oublié" }
const ACTION: Record<Mode, string> = { in: "Me connecter", up: "Créer mon compte", reset: "Recevoir un lien" }

const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

export function Login() {
  const [mode, setMode] = useState<Mode>("in")
  const [mail, setMail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const go = (m: Mode) => { setMode(m); setError(""); setSent(false) }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const address = mail.trim()
    if (!address) return setError("Indique ton adresse e-mail.")
    if (mode !== "reset" && !password) return setError("Indique ton mot de passe.")
    if (mode === "up" && password.length < MIN) return setError(`Choisis un mot de passe d’au moins ${MIN} caractères.`)
    setBusy(true)
    setError("")
    try {
      if (mode === "in") await signIn(address, password)
      else if (mode === "up") await signUp(address, password)
      else { await resetPassword(address); setSent(true) }
    } catch (x) { setError(explain(x)) }
    setBusy(false)
  }
  async function withGoogle() {
    setError("")
    try { await signInGoogle() } catch (x) { setError(explain(x)) }
  }
  return (
    <>
      <header className="bg-sky pt-[env(safe-area-inset-top,0px)] text-sky-ink"><Hero title="La quête du frigo" /></header>
      <main className="mx-auto max-w-[460px] px-4 py-8">
        <h2 className="mb-5 font-pixel text-[clamp(38px,10vw,48px)] leading-none font-normal">{TITLE[mode]}</h2>
        {mode !== "reset" && <>
          <Button type="button" variant="secondary" className="h-13 w-full bg-card text-[17px] hover:bg-accent" onClick={withGoogle}><GoogleLogo />Continuer avec Google</Button>
          <p className="my-5 flex items-center gap-3 text-muted-foreground before:h-1 before:flex-1 before:bg-border after:h-1 after:flex-1 after:bg-border">ou avec ton e-mail</p>
        </>}
        <form onSubmit={submit} noValidate className="grid gap-4">
          <div className="grid gap-1.5"><Label htmlFor="mail" className="text-base">Adresse e-mail</Label><Input id="mail" type="email" autoComplete="username" className="bg-card" value={mail} onChange={(e) => setMail(e.target.value)} /></div>
          {mode !== "reset" && <div className="grid gap-1.5"><Label htmlFor="pass" className="text-base">Mot de passe</Label><Input id="pass" type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} className="bg-card" value={password} onChange={(e) => setPassword(e.target.value)} />{mode === "up" && <p className="text-[15px] text-muted-foreground">Au moins {MIN} caractères.</p>}</div>}
          <p role="alert" className="font-medium text-destructive empty:hidden">{error}</p>
          <p role="status" className="font-medium text-leaf empty:hidden">{sent && "Si un compte existe avec cette adresse, un lien vient de partir. Regarde aussi dans les indésirables."}</p>
          <Button disabled={busy} className="h-13 text-[17px]">{ACTION[mode]}</Button>
        </form>
        <div className="mt-6 grid gap-2">
          {mode === "in" ? <>
            <Button variant="secondary" onClick={() => go("up")}>Créer un compte</Button>
            <Button variant="ghost" onClick={() => go("reset")}>Mot de passe oublié</Button>
          </> : <Button variant="ghost" onClick={() => go("in")}>J’ai déjà un compte</Button>}
        </div>
      </main>
    </>
  )
}

export function AccountSheet({ close }: { close: () => void }) {
  const [removing, setRemoving] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  async function run(f: () => Promise<void>) {
    setBusy(true)
    setError("")
    try { await f() } catch (e) { setError(explain(e)) }
    setBusy(false)
  }
  const save = () => run(async () => {
    const url = URL.createObjectURL(new Blob([await exportAll()], { type: "application/json" }))
    const a = Object.assign(document.createElement("a"), { href: url, download: "mes-courses-et-recettes.json" })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  })
  const load = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (file) void run(async () => { if (importAll(await file.text())) close() })
  }
  return (
    <ResponsiveSheet title="Mon compte" onClose={close}>
      <div className="grid gap-4">
        <p className="wrap-anywhere">Connecté avec <b className="font-semibold">{myEmail()}</b>. Tes recettes, tes repas et ta liste ne sont visibles qu’avec ce compte.</p>
        <Button variant="secondary" disabled={busy} onClick={save}><DownloadIcon />Télécharger mes données</Button>
        <Button asChild variant="secondary"><label className="focus-within:shadow-[inset_0_0_0_4px_var(--ring)]"><UploadIcon />Importer un fichier<input type="file" accept=".json,application/json" className="sr-only" onChange={load} /></label></Button>
        <Button disabled={busy} onClick={() => run(leave)}><LogOutIcon />Me déconnecter</Button>
        <p role="alert" className="font-medium text-destructive empty:hidden">{error}</p>
        {!removing ? <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setRemoving(true)}><Trash2Icon />Supprimer mon compte</Button> : (
          <form noValidate className="grid gap-3 border-t-2 pt-4" onSubmit={(e) => { e.preventDefault(); void run(async () => { await removeAccount(password); toast("Compte supprimé") }) }}>
            <p>Ton compte et toutes tes données seront effacés définitivement. {hasPassword() ? "Tape ton mot de passe pour confirmer." : "Google te demandera de confirmer ton compte."}</p>
            {hasPassword() && <><Label htmlFor="del-pass" className="text-base">Mot de passe</Label>
            <Input id="del-pass" type="password" autoComplete="current-password" className="bg-card" value={password} onChange={(e) => setPassword(e.target.value)} /></>}
            <div className="flex gap-2">
              <Button type="button" variant="secondary" className="flex-1" onClick={() => { setRemoving(false); setPassword(""); setError("") }}>Garder mon compte</Button>
              <Button disabled={busy || (hasPassword() && !password)} variant="ghost" className="flex-1 text-destructive hover:text-destructive">Tout effacer</Button>
            </div>
          </form>
        )}
      </div>
    </ResponsiveSheet>
  )
}
