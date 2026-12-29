import { useState, type FormEvent } from "react"
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Gauge, Pixel } from "@/components/pixel"
import { ResponsiveSheet } from "@/components/responsive-sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { capital, parseLine, toNumber } from "@/lib/food"
import { dayLog, dayTotal, eatPlanned, goal, logFood, planKey, plannedMacro, uneat } from "@/lib/log"
import { estimate, kcalText, NOTHING, split, type Macro } from "@/lib/nutrition"
import { dishSprite } from "@/lib/sprites"
import { dayAt, frDate, iso, MEALS, ready, useStore, view, WEEKS_BACK } from "@/lib/store"
import type { Sheet } from "@/lib/ui-state"
import { cn } from "@/lib/utils"

export type OnFood = (date: string, slot: string, text?: string, planned?: boolean) => void
const MACROS = [["prot", "Protéines"], ["carb", "Glucides"], ["fat", "Lipides"]] as const
const g = (n: number) => Math.round(n).toLocaleString("fr-FR") + " g"
const detail = (m: Macro) => `≈ ${kcalText(m.kcal)}, ${g(m.prot)} prot., ${g(m.carb)} gluc., ${g(m.fat)} lip.`

/** Calories mangées, face à l'objectif s'il existe. */
export function DaySummary({ date }: { date: string }) {
  useStore()
  const { kcal } = dayTotal(date), aim = goal(), left = aim - kcal
  return (
    <span className="grid gap-2.5">
      <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span><b className="font-pixel text-5xl leading-none font-normal">{kcalText(kcal)}</b> {kcal > 0 ? "mangées" : "pour l’instant"}</span>
        {aim > 0 && <span className="text-muted-foreground">{left > 5 ? `${kcalText(left)} avant ton objectif` : left < -aim * 0.05 ? `${kcalText(-left)} au-dessus de l’objectif` : "Objectif atteint"}</span>}
      </span>
      {aim > 0 && <Gauge value={Math.round(kcal)} max={aim} label="Calories mangées sur l’objectif du jour" fill="bg-primary" />}
    </span>
  )
}

function Macros({ total }: { total: Macro }) {
  const aim = goal(), target = split(aim)
  return (
    <dl className="grid grid-cols-3 gap-2.5">
      {MACROS.map(([k, label]) => (
        <div key={k} className="grid content-start gap-1.5">
          <dt className="text-[15px] leading-tight">{label}</dt>
          <dd className="grid gap-1.5"><span className="leading-none"><b className="font-pixel text-3xl leading-none font-normal">{g(total[k])}</b>{aim > 0 && <span className="block text-[15px] text-muted-foreground">sur {g(target[k])}</span>}</span>
            {aim > 0 && <Gauge value={Math.round(total[k])} max={Math.round(target[k])} label={label} cells={6} />}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Un repas prévu, à marquer comme mangé. */
export function MealRow({ slot, label, onOpen, onFood }: { slot: string; label?: string; onOpen: () => void; onFood: OnFood }) {
  useStore()
  const p = view("plan").get(slot), eaten = view("log").get(planKey(slot)), macro = eaten ?? plannedMacro(slot), [date, s] = slot.split("_")
  if (!p && !eaten) return null
  const name = eaten?.name ?? view("recipes").get(p?.recipeId ?? "")?.name ?? p!.name
  // Sans recette, les calories ne peuvent pas être calculées : on les demande.
  const toggle = () => (eaten ? uneat(planKey(slot)) : plannedMacro(slot) ? eatPlanned(slot) : onFood(date, s, name, true))
  const text = <>
    <span className="pxx grid size-12 shrink-0 place-items-center bg-(--d1)"><Pixel name={dishSprite(name)} size={36} /></span>
    <span className="min-w-0 flex-1 leading-tight">{label && <span className="block text-[13px] text-muted-foreground">{label}</span>}<span className="font-medium wrap-break-word">{name}</span>{macro && <span className="block text-[13px] text-muted-foreground">{label ? "≈ " + kcalText(macro.kcal) : detail(macro)}</span>}</span>
  </>
  return (
    <div className={cn("pxx flex items-center gap-2 p-2.5", eaten ? "bg-taken" : "bg-card")}>
      {p ? <button className="flex min-w-0 flex-1 items-center gap-2.5 text-left outline-none" onClick={onOpen}>{text}</button> : <div className="flex min-w-0 flex-1 items-center gap-2.5">{text}</div>}
      <Button variant={eaten ? "default" : "secondary"} aria-pressed={!!eaten} aria-label={"Mangé : " + name} className={cn("px-3", eaten && "bg-leaf text-background hover:bg-leaf")} onClick={toggle}>{eaten ? <><CheckIcon />Mangé</> : "Mangé ?"}</Button>
    </div>
  )
}

export function Track({ ago, onAgo, onSlot, onFood, onQuiz }: { ago: number; onAgo: (n: number) => void; onSlot: (s: string) => void; onFood: OnFood; onQuiz: () => void }) {
  useStore()
  if (!ready()) return null
  const day = dayAt(-ago), date = iso(day), log = dayLog(date), page = Math.floor(ago / 7), last = WEEKS_BACK - 1
  return (
    <div className="mx-auto grid max-w-[640px] gap-7">
      <div>
        <div className="mb-3 flex items-center gap-1">
          <h2 className="min-w-0 flex-1 font-pixel text-[clamp(34px,9vw,42px)] leading-[0.9] font-normal">{ago === 0 ? "Aujourd’hui" : ago === 1 ? "Hier" : capital(frDate(day, { weekday: "long", day: "numeric", month: "long" }))}</h2>
          <Button variant="ghost" size="icon" aria-label="Sept jours plus tôt" disabled={page >= last} onClick={() => onAgo(Math.min(ago + 7, last * 7 + 6))}><ChevronLeftIcon /></Button>
          <Button variant="ghost" size="icon" aria-label="Sept jours plus tard" disabled={page === 0} onClick={() => onAgo(ago - 7)}><ChevronRightIcon /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1" role="group" aria-label="Jour affiché">
          {[6, 5, 4, 3, 2, 1, 0].map((i) => {
            const n = page * 7 + i, d = dayAt(-n), kcal = dayTotal(iso(d)).kcal, on = n === ago
            return (
              <button key={n} aria-pressed={on} onClick={() => onAgo(n)}
                className={cn("px flex min-w-0 flex-col items-center gap-1 py-2 leading-none outline-none", on ? "bg-leaf text-background" : "bg-card hover:bg-accent")}>
                <span className="sr-only">{`${frDate(d, { weekday: "long", day: "numeric", month: "long" })} : ${kcal ? kcalText(kcal) : "rien de noté"}`}</span>
                <span aria-hidden="true" className="text-sm">{frDate(d, { weekday: "short" }).slice(0, 3)}</span><span aria-hidden="true" className="font-pixel text-2xl leading-none">{d.getDate()}</span>
                <span aria-hidden="true" className={cn("text-[12px]", !on && "text-muted-foreground")}>{kcal ? (Math.round(kcal / 10) * 10).toLocaleString("fr-FR") : "–"}</span>
              </button>)
          })}
        </div>
      </div>
      <div className="pxx grid gap-5 bg-card p-4">
        <DaySummary date={date} />
        <Macros total={dayTotal(date)} />
        {!goal() && <Button variant="secondary" onClick={onQuiz}>Définir mon objectif de calories</Button>}
      </div>
      {MEALS.map(([m, label]) => {
        const slot = date + "_" + m, extras = log.filter(([, l]) => l.slot === m && !l.planned), has = view("plan").has(slot) || view("log").has(planKey(slot))
        return (
          <section key={m} className="grid gap-2">
            <div className="flex items-center gap-2"><h3 className="flex-1 font-pixel text-[26px] leading-none font-normal text-leaf">{label}</h3><Button variant="ghost" aria-label={"Ajouter un aliment, " + label.toLowerCase()} onClick={() => onFood(date, m)}><PlusIcon />Ajouter</Button></div>
            {has && <MealRow slot={slot} onOpen={() => onSlot(slot)} onFood={onFood} />}
            {extras.map(([id, l]) => (
              <div key={id} className="pxx flex items-center gap-2.5 bg-taken p-2.5">
                <span className="pxx grid size-12 shrink-0 place-items-center bg-(--d1)"><Pixel name={dishSprite(l.name)} size={36} /></span>
                <span className="min-w-0 flex-1 leading-tight"><span className="font-medium wrap-break-word">{l.name}</span><span className="block text-[13px] text-muted-foreground">{detail(l)}</span></span>
                <Button variant="ghost" size="icon" aria-label={"Retirer " + l.name} onClick={() => uneat(id, `« ${l.name} » retiré du suivi`)}><Trash2Icon /></Button>
              </div>
            ))}
            {!has && !extras.length && <p className="text-muted-foreground">Rien de noté.</p>}
          </section>)
      })}
      <p className="text-[15px] text-muted-foreground">Ces valeurs sont des estimations pour une personne, calculées à partir des ingrédients.{goal() > 0 && " Les repères correspondent à 25 % des calories en protéines, 45 % en glucides et 30 % en lipides. Ce n’est pas un avis médical."}</p>
    </div>
  )
}

const FIELDS = [["kcal", "Calories"], ["prot", "Protéines (g)"], ["carb", "Glucides (g)"], ["fat", "Lipides (g)"]] as const
export function FoodSheet({ s, set, close }: { s: Extract<Sheet, { t: "food" }>; set: (s: Sheet) => void; close: () => void }) {
  const [error, setError] = useState("")
  const parsed = parseLine(s.text), guess = parsed ? estimate(parsed) : null, known = !!guess?.known && !s.planned
  function save(e: FormEvent) {
    e.preventDefault()
    if (!parsed) return setError("Écris ce que tu as mangé.")
    if (!known && !s.kcal.trim()) return setError("Je ne connais pas les calories de cet aliment. Indique-les, même à peu près.")
    const m = { ...(known ? guess!.macro : NOTHING) }
    for (const [k, label] of FIELDS) if (s[k].trim()) {
      const v = toNumber(s[k].replace(/\s/g, ""))
      if (!(v >= 0 && v <= 5000)) return setError(`${label} : indique un nombre entre 0 et 5000.`)
      m[k] = v
    }
    if (logFood({ date: s.date, slot: s.slot, name: s.text.trim().slice(0, 120), planned: s.planned }, m)) close()
  }
  return (
    <ResponsiveSheet title="Ajouter un aliment" subtitle={frDate(new Date(s.date + "T12:00"), { weekday: "long", day: "numeric", month: "long" })} locked onClose={close}>
      <form className="grid gap-4" onSubmit={save} noValidate>
        <div className="grid gap-1.5"><Label htmlFor="e-text" className="text-base">Aliment et quantité</Label><Input id="e-text" className="bg-card" autoComplete="off" placeholder="150 g de skyr, 1 banane…" maxLength={120} value={s.text} onChange={(e) => { setError(""); set({ ...s, text: e.target.value }) }} /></div>
        {!s.planned && <div className="grid gap-1.5"><Label htmlFor="e-slot" className="text-base">Moment</Label>
          <Select value={s.slot} onValueChange={(slot) => set({ ...s, slot })}><SelectTrigger id="e-slot" className="w-full bg-card"><SelectValue /></SelectTrigger><SelectContent>{MEALS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select></div>}
        {known && <p className="px frame bg-card px-4 py-3" role="status">{detail(guess!.macro)}{guess!.g > 0 && <span className="block text-[15px] text-muted-foreground">Estimation pour environ {g(guess!.g)}. Corrige-la si tu as l’étiquette.</span>}</p>}
        {parsed && !known && <p className="text-muted-foreground" role="status">Je ne sais pas estimer cet aliment. Indique au moins ses calories.</p>}
        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map(([k, label]) => <div key={k} className="grid gap-1.5"><Label htmlFor={"e-" + k} className="text-base">{label}</Label><Input id={"e-" + k} className="bg-card" inputMode="decimal" placeholder={known ? String(Math.round(guess!.macro[k])) : ""} value={s[k]} onChange={(e) => { setError(""); set({ ...s, [k]: e.target.value }) }} /></div>)}
        </div>
        <p role="alert" className="font-medium text-destructive empty:hidden">{error}</p>
        <Button className="h-13 text-[17px]">Ajouter à mon suivi</Button>
      </form>
    </ResponsiveSheet>
  )
}
