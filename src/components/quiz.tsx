import { useState, type FormEvent, type ReactNode } from "react"
import { ArrowLeftIcon, BanIcon, CheckIcon, RefreshCwIcon } from "lucide-react"
import { toast } from "sonner"
import { Gauge, Pixel } from "@/components/pixel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Stepper } from "@/components/stepper"
import { num, toNumber } from "@/lib/food"
import { average, buildMenu, candidates, DIETS, FOODS, kindOf, mealMacro, recipeOf, replaced, saveMenu, swap, wanted, type Kind } from "@/lib/menu"
import { ACTIVITY, dailyNeed, GOALS, KCAL_MAX, KCAL_MIN, kcalText } from "@/lib/nutrition"
import { dishSprite } from "@/lib/sprites"
import { commit, frDate, MEALS, useStore, view, weekDay } from "@/lib/store"
import { profileOf, type Quiz } from "@/lib/ui-state"
import { cn } from "@/lib/utils"

const TITLES = ["Combien de calories par jour ?", "Quels repas prévoir ?", "Qu’est-ce que tu aimes ?", "Combien de plats différents ?", "Ton menu"]
const flip = (l: string[], x: string) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x])

function Choice({ on, onClick, children, className }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={cn("px min-h-12 px-4 py-2 text-left font-medium outline-none", on ? "bg-leaf text-background" : "bg-card hover:bg-accent", className)}>{children}</button>
}
function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="grid min-w-0 content-start gap-1.5"><Label htmlFor={id} className="text-base">{label}</Label>{children}</div>
}
function Pick({ id, value, options, onChange }: { id: string; value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger id={id} className="w-full min-w-0 bg-card *:data-[slot=select-value]:truncate"><SelectValue /></SelectTrigger><SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>
}
const Head = ({ children }: { children: ReactNode }) => <h3 className="font-pixel text-[26px] leading-none font-normal text-leaf">{children}</h3>
const Line = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex items-center justify-between gap-3"><span>{label}</span>{children}</div>

type Props = { q: Quiz; set: (q: Quiz) => void; close: () => void; done: (off: number) => void }

function Calories({ q, up }: { q: Quiz; up: (p: Partial<Quiz>) => void }) {
  const num3 = (id: "age" | "cm" | "kg", label: string) => <Field id={"q-" + id} label={label}><Input id={"q-" + id} className="bg-card" inputMode="decimal" value={q[id]} onChange={(e) => up({ [id]: e.target.value })} /></Field>
  const need = q.know ? 0 : estimate(q)
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Choice on={!q.know} onClick={() => up({ know: false })}>Aide-moi à l’estimer</Choice>
        <Choice on={q.know} onClick={() => up({ know: true })}>Je connais mon chiffre</Choice>
      </div>
      {q.know ? (
        <Field id="q-kcal" label="Calories par jour et par personne"><Input id="q-kcal" className="bg-card" inputMode="numeric" placeholder="2200" value={q.kcalText} onChange={(e) => up({ kcalText: e.target.value })} /></Field>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sexe, pour le calcul">
            <Choice on={q.sex === "f"} onClick={() => up({ sex: "f" })}>Femme</Choice>
            <Choice on={q.sex === "h"} onClick={() => up({ sex: "h" })}>Homme</Choice>
          </div>
          <div className="grid grid-cols-3 gap-2">{num3("age", "Âge")}{num3("cm", "Taille (cm)")}{num3("kg", "Poids (kg)")}</div>
          <Field id="q-act" label="Activité"><Pick id="q-act" value={q.act} options={ACTIVITY} onChange={(act) => up({ act })} /></Field>
          <Field id="q-goal" label="Objectif"><Pick id="q-goal" value={q.goal} options={GOALS} onChange={(goal) => up({ goal })} /></Field>
          {need > 0 && <p className="px frame bg-card px-4 py-3 font-pixel text-3xl leading-none">≈ {kcalText(need)} par jour</p>}
          <p className="text-[15px] text-muted-foreground">C’est une estimation pour adulte, pas un avis médical. Ton âge, ta taille et ton poids servent au calcul et ne sont pas enregistrés.</p>
        </>
      )}
    </>
  )
}
const body = (q: Quiz) => ({ age: toNumber(q.age || "0"), cm: toNumber(q.cm || "0"), kg: toNumber(q.kg || "0") })
function estimate(q: Quiz) {
  const { age, cm, kg } = body(q)
  return q.sex && age >= 18 && age <= 100 && cm >= 120 && cm <= 230 && kg >= 35 && kg <= 250 ? dailyNeed({ sex: q.sex, age, cm, kg, act: +q.act, goal: +q.goal }) : 0
}

function Foods({ q, up }: { q: Quiz; up: (p: Partial<Quiz>) => void }) {
  // une touche : j'aime ; deux : jamais ; trois : neutre
  const next = (id: string) => q.yes.includes(id) ? up({ yes: flip(q.yes, id), no: [...q.no, id] }) : q.no.includes(id) ? up({ no: flip(q.no, id) }) : up({ yes: [...q.yes, id] })
  return (
    <>
      <p>Touche une fois pour « j’aime », deux fois pour « jamais ». Laisse le reste tel quel.</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {FOODS.map((f) => {
          const yes = q.yes.includes(f.id), no = q.no.includes(f.id)
          return (
            <li key={f.id} className="grid">
              <button type="button" onClick={() => next(f.id)} aria-label={`${f.label} : ${yes ? "j’aime" : no ? "jamais" : "neutre"}`}
                className={cn("pxx relative flex flex-col items-center gap-1.5 px-1 pt-4 pb-3 text-center text-[15px] leading-tight font-medium outline-none", yes ? "bg-taken" : no ? "bg-(--d0)" : "bg-card hover:bg-accent")}>
                <Pixel name={f.sprite} size={48} className={cn(no && "opacity-40")} />
                <span className={cn(no && "line-through")}>{f.label}</span>
                {(yes || no) && <span className={cn("px absolute top-1.5 right-1.5 grid size-7 place-items-center text-background", yes ? "bg-leaf" : "bg-destructive")}>{yes ? <CheckIcon className="size-5" /> : <BanIcon className="size-5" />}</span>}
              </button>
            </li>)
        })}
      </ul>
      <Head>Régime</Head>
      <div className="flex flex-wrap gap-2">{DIETS.map((d) => <Choice key={d.id} on={q.diets.includes(d.id)} onClick={() => up({ diets: flip(q.diets, d.id) })}>{d.label}</Choice>)}</div>
      <Field id="q-other" label="Autres aliments à éviter"><Input id="q-other" className="bg-card" placeholder="kiwi, moutarde" value={q.other} onChange={(e) => up({ other: e.target.value })} /></Field>
      <p className="text-[15px] text-muted-foreground">Le tri se fait sur le nom des ingrédients. En cas d’allergie, vérifie toujours les étiquettes.</p>
    </>
  )
}

const KIND_LABEL: Record<Kind, string> = { matin: "Petits déjeuners", main: "Plats du midi et du soir", aprem: "En-cas" }
const kindsOf = (q: Quiz) => (["matin", "main", "aprem"] as Kind[]).filter((k) => q.meals.some((m) => kindOf(m) === k))
const slotCount = (q: Quiz, k: Kind) => q.meals.filter((m) => kindOf(m) === k).length * 7

function Variety({ q, up }: { q: Quiz; up: (p: Partial<Quiz>) => void }) {
  const key = { main: "dishes", matin: "breakfasts", aprem: "snacks" } as const
  return (
    <>
      <p>Moins de plats, c’est moins de cuisine et une liste plus courte.</p>
      {kindsOf(q).map((k) => {
        const have = candidates(profileOf(q), k).length, n = Math.min(q[key[k]], slotCount(q, k))
        return (
          <div key={k} className="grid gap-1">
            <Line label={KIND_LABEL[k]}><Stepper what={KIND_LABEL[k].toLowerCase()} value={n} max={slotCount(q, k)} onChange={(v) => up({ [key[k]]: v })} /></Line>
            {have < n && <p className="font-medium text-destructive">{have ? `Seulement ${have} ${have > 1 ? "recettes correspondent" : "recette correspond"} à tes choix. ${have > 1 ? "Elles seront répétées" : "Elle sera répétée"}.` : "Aucune recette ne correspond à tes choix. Reviens en arrière pour en assouplir un."}</p>}
          </div>)
      })}
      <Head>Temps de cuisine maximum</Head>
      <div className="flex flex-wrap gap-2">{[[0, "Peu importe"], [15, "15 min"], [30, "30 min"], [45, "45 min"]].map(([v, l]) => <Choice key={v} on={q.minutes === v} onClick={() => up({ minutes: Number(v) })}>{l}</Choice>)}</div>
    </>
  )
}

function Menu({ q, up }: { q: Quiz; up: (p: Partial<Quiz>) => void }) {
  const avg = average(q.menu), p = profileOf(q)
  const weeks = [0, 1, 2, 3, 4, 5].map((n) => [String(n), `${n === 0 ? "Cette semaine" : n === 1 ? "Semaine prochaine" : "Semaine"} du ${frDate(weekDay(n, 0), { day: "numeric", month: "long" })}`] as const)
  const change = (id: string) => { const m = swap(p, q.menu, id); if (m) up({ menu: m }); else toast("Aucun autre plat ne correspond à tes choix.") }
  const over = replaced(q.menu, q.off), far = Math.abs(avg.kcal - q.kcal) > q.kcal * 0.08
  return (
    <>
      <div className="px frame grid gap-3 bg-card p-4 min-[360px]:grid-cols-2">
        <p><b className="block font-pixel text-4xl leading-none font-normal">≈ {kcalText(avg.kcal)}</b>par jour, pour {q.kcal.toLocaleString("fr-FR")} visées</p>
        <p><b className="block font-pixel text-4xl leading-none font-normal">≈ {Math.round(avg.prot)} g</b>de protéines par jour</p>
      </div>
      {far && <p className="font-medium text-destructive">Avec ces recettes, je n’atteins pas tout à fait ton objectif. Change un plat ou ajoute un repas.</p>}
      {kindsOf(q).map((k) => {
        const ids = [...new Set(q.menu.filter((m) => kindOf(m.meal) === k).map((m) => m.id))]
        return ids.length > 0 && (
          <section key={k} className="grid gap-2">
            <Head>{KIND_LABEL[k]}</Head>
            <ul className="grid gap-2 lg:grid-cols-2">{ids.map((id) => {
              const r = recipeOf(id), l = q.menu.filter((m) => m.id === id), kcal = l.reduce((a, m) => a + mealMacro(id, m.k).kcal, 0) / l.length
              return r && (
                <li key={id} className="pxx flex items-center gap-3 bg-card p-2.5">
                  <span className="pxx grid size-14 shrink-0 place-items-center bg-(--d2)"><Pixel name={dishSprite(r.name)} size={48} /></span>
                  <span className="min-w-0 flex-1 leading-tight"><b className="block font-semibold wrap-break-word">{r.name}</b><span className="text-[15px] text-muted-foreground">{l.length} fois, ≈ {kcalText(kcal)}{r.minutes ? `, ${num(r.minutes)} min` : ""}</span></span>
                  <Button type="button" variant="ghost" size="icon" aria-label={"Changer " + r.name} onClick={() => change(id)}><RefreshCwIcon /></Button>
                </li>)
            })}</ul>
          </section>)
      })}
      <Button type="button" variant="secondary" onClick={() => up({ menu: buildMenu(p) })}><RefreshCwIcon />Proposer un autre menu</Button>
      <Field id="q-week" label="Pour quelle semaine ?"><Pick id="q-week" value={String(q.off)} options={weeks} onChange={(v) => up({ off: +v })} /></Field>
      {over > 0 && <p className="font-medium text-destructive">{over > 1 ? `${over} repas sont déjà prévus cette semaine-là. Ils seront remplacés.` : "Un repas est déjà prévu cette semaine-là. Il sera remplacé."}</p>}
    </>
  )
}

export function QuizFlow({ q, set, close, done }: Props) {
  useStore()
  const [error, setError] = useState("")
  const up = (p: Partial<Quiz>) => { setError(""); set({ ...q, ...p }) }
  const over = q.step === 4 ? replaced(q.menu, q.off) : 0

  function next(e: FormEvent) {
    e.preventDefault()
    let q2 = q
    if (q.step === 0) {
      const kcal = q.know ? Math.round(toNumber(q.kcalText.replace(/\s/g, "") || "0")) : estimate(q)
      if (q.know && !(kcal >= KCAL_MIN && kcal <= KCAL_MAX)) return setError(`Indique un nombre entre ${KCAL_MIN} et ${KCAL_MAX}.`)
      if (!q.know && body(q).age > 0 && body(q).age < 18) return setError("Ce calcul ne vaut que pour les adultes. Entre plutôt un chiffre donné par un professionnel de santé.")
      if (!kcal) return setError("Remplis le sexe, l’âge, la taille et le poids pour que je calcule.")
      q2 = { ...q, kcal }
    }
    if (q.step === 1 && !q.meals.length) return setError("Choisis au moins un repas.")
    if (q.step === 3) {
      const menu = buildMenu(profileOf(q))
      if (!menu.length) return setError("Aucune recette ne correspond à tes choix. Reviens en arrière pour en assouplir un.")
      if (!commit([["settings", "profile", { profile: profileOf(q) }], ["settings", "app", { ...view("settings").get("app"), servings: q.persons }]])) return
      q2 = { ...q, menu }
    }
    if (q.step === 4) { if (saveMenu(profileOf(q), q.menu, q.off)) done(q.off); return }
    setError("")
    set({ ...q2, step: q.step + 1 })
    scrollTo(0, 0)
  }

  return (
    <section aria-label="Questionnaire" className="mx-auto max-w-[920px] px-4 pt-4 pb-6">
      <form onSubmit={next} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <div className="flex items-center gap-3"><div className="flex-1"><Gauge value={q.step + 1} max={5} label="Étape du questionnaire" /></div><Button type="button" variant="ghost" onClick={close}>{q.step === 4 ? "Quitter" : "Plus tard"}</Button></div>
        <h2 className="font-pixel text-[clamp(34px,9vw,46px)] leading-[0.9] font-normal text-balance">{TITLES[q.step]}</h2>
        {q.step === 0 && <Calories q={q} up={up} />}
        {q.step === 1 && <>
          <div className="grid grid-cols-2 gap-2">{MEALS.map(([m, l]) => <Choice key={m} on={q.meals.includes(m)} onClick={() => up({ meals: MEALS.map(([x]) => x).filter((x) => (x === m) !== q.meals.includes(x)) })}>{l}</Choice>)}</div>
          <Line label="Nombre de personnes"><Stepper value={q.persons} max={20} onChange={(persons) => up({ persons })} /></Line>
          <p className="text-[15px] text-muted-foreground">Chaque personne aura la même portion.</p>
        </>}
        {q.step === 2 && <Foods q={q} up={up} />}
        {q.step === 3 && <Variety q={q} up={up} />}
        {q.step === 4 && <Menu q={q} up={up} />}
        <p role="alert" className="font-medium text-destructive empty:hidden">{error}</p>
        <div className="sticky bottom-0 -mx-4 flex gap-2 bg-background px-4 pt-2 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
          {q.step > 0 && <Button type="button" variant="secondary" className="h-13" aria-label="Étape précédente" onClick={() => up({ step: q.step - 1 })}><ArrowLeftIcon /></Button>}
          <Button className="h-13 flex-1 text-[17px] whitespace-normal leading-tight">{q.step < 3 ? "Continuer" : q.step === 3 ? "Voir mon menu" : over ? `Remplacer ${over > 1 ? `ces ${over} repas` : "ce repas"} et faire ma liste` : "Garder ce menu et faire ma liste"}</Button>
        </div>
      </form>
    </section>
  )
}
