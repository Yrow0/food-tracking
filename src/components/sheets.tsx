import { Fragment, useState, type FormEvent, type ReactNode } from "react"
import { CalendarPlusIcon, HeartIcon, PencilIcon, PlusIcon, ShoppingBasketIcon, Trash2Icon, UtensilsIcon } from "lucide-react"
import { AccountSheet } from "@/components/account"
import { FoodSheet } from "@/components/track"
import { Pixel } from "@/components/pixel"
import { ResponsiveSheet } from "@/components/responsive-sheet"
import { Stepper } from "@/components/stepper"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AISLES, capital, CATS, formatQty, num, parseLine, slug, toBase, toNumber, UNIT_NAMES } from "@/lib/food"
import { addOps, commit, dayAt, frDate, iso, itemId, MEALS, persons, scaled, setMeal, setMealServings, shopLines, slotName, sortedRecipes, total, useStore, view } from "@/lib/store"
import type { Ingredient, Op } from "@/lib/types"
import { openEdit, openPlan, openRecipe, openShop, openSlot, PIECE, type Sheet } from "@/lib/ui-state"
import { logRecipe } from "@/lib/log"
import { ideas, origin, SOURCE, useIdeas } from "@/lib/ideas"
import { keep, mealMacro, recipeOf } from "@/lib/menu"
import { kcalText } from "@/lib/nutrition"
import { dishSprite, foodSprite } from "@/lib/sprites"
import { cn } from "@/lib/utils"

type P<T extends Sheet["t"]> = { s: Extract<Sheet, { t: T }>; set: (s: Sheet) => void; close: () => void }

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="grid min-w-0 content-start gap-1.5"><Label htmlFor={id} className="text-base leading-tight">{label}</Label>{children}</div>
}
function Pick({ id, value, options, onChange }: { id: string; value: string; options: (readonly [string, string])[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full bg-card"><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  )
}
const same = (l: string[]) => l.map((x) => [x, x] as const)
const Problem = ({ children }: { children: string }) => <p role="alert" className="font-medium text-destructive empty:hidden">{children}</p>
const RedButton = (p: React.ComponentProps<typeof Button>) => <Button type="button" variant="ghost" className="text-destructive hover:text-destructive" {...p} />
const body = "grid gap-4"

/** Les recettes de chefs annoncent chaque partie : « La sauce : … ». */
function Step({ text, titled }: { text: string; titled: boolean }) {
  const m = titled && text.match(/^([^:.]{3,60}) : (.+)$/s)
  return m ? <><b className="font-semibold">{m[1]}.</b> {m[2]}</> : text
}
function RecipeSheet({ s, set, close }: P<"recipe">) {
  useIdeas()
  const r = recipeOf(s.id), saved = view("recipes").has(s.id), from = origin(s.id)
  if (!r) return null
  const lines = scaled(r, s.n, undefined, s.k)
  // Une idée utilisée rejoint « Mes recettes ».
  const use = (f: () => void) => () => { if (keep(s.id)) f() }
  const craft = [...new Set((r.ingredients ?? []).map((i) => foodSprite(i.name)))].slice(0, 3)
  return (
    <ResponsiveSheet title={r.name} subtitle={[r.cat, r.minutes ? num(r.minutes) + " min" : "", from?.level?.toLowerCase(), "environ " + kcalText(mealMacro(s.id, s.k ?? 1).kcal) + " par personne"].filter(Boolean).join(", ")} onClose={close}>
      <div className={body}>
        <div aria-hidden="true" className="flex items-center gap-1.5 font-pixel text-3xl sm:gap-3">
          {craft.map((x, k) => <Fragment key={x}>{k > 0 && "+"}<span className="px bg-card p-1.5 sm:p-2.5"><Pixel name={x} size={48} /></span></Fragment>)}
          =<span className="px frame bg-secondary p-2 sm:p-3"><Pixel name={dishSprite(r.name)} size={48} /></span>
        </div>
        <div className="flex items-center gap-3"><Stepper value={s.n} onChange={(n) => set({ ...s, n })} /><span className="text-muted-foreground">{s.n > 1 ? "personnes" : "personne"}</span></div>
        {!!s.k && s.k !== 1 && <p className="text-muted-foreground">Quantités ajustées à ton objectif de calories.</p>}
        {!saved && <Button className="h-13 text-[17px]" onClick={() => keep(s.id)}><PlusIcon />Ajouter à mes recettes</Button>}
        <div className="flex flex-wrap gap-2">
          <Button className="flex-auto" variant={saved ? "default" : "secondary"} onClick={use(() => set(openShop([{ id: s.id, n: s.n, k: s.k, key: "r-" + s.id }])))}><ShoppingBasketIcon />Ajouter aux courses</Button>
          <Button className="flex-auto" variant="secondary" onClick={use(() => set(openPlan(s.id, s.n)))}><CalendarPlusIcon />Planifier</Button>
          <Button className="flex-auto" variant="secondary" onClick={use(() => { if (logRecipe(s.id, s.k ?? 1)) close() })}><UtensilsIcon />J’en ai mangé</Button>
        </div>
        <h3 className="font-pixel text-3xl leading-none font-normal text-leaf">Ingrédients</h3>
        <ul className="-mt-2">{lines.map((i, k) => <Fragment key={k}>{i.section && i.section !== lines[k - 1]?.section && <li className="pt-3 font-semibold">{i.section}</li>}<li className="flex items-center gap-3 border-b-2 py-1.5"><Pixel name={foodSprite(i.name)} size={24} /><span className="min-w-0 flex-1 wrap-anywhere">{capital(i.name)}</span><b className="font-pixel text-xl font-normal whitespace-nowrap">{formatQty(i.qty, i.unit)}</b></li></Fragment>)}</ul>
        {r.steps?.length > 0 && <>
          <h3 className="font-pixel text-3xl leading-none font-normal text-leaf">Préparation</h3>
          <ol className="-mt-1 grid list-decimal gap-2.5 pl-6 marker:font-pixel marker:text-xl marker:text-primary">{r.steps.map((x, k) => <li key={k} className="wrap-anywhere"><Step text={x} titled={!!from} /></li>)}</ol>
        </>}
        {from && <p className="text-sm text-muted-foreground">D’après {from.chef ? `une recette de ${from.chef}, ` : ""}<a className="underline" href={from.url ?? SOURCE.url} target="_blank" rel="noreferrer">{SOURCE.name}</a> (<a className="underline" href={SOURCE.licenceUrl} target="_blank" rel="noreferrer">{SOURCE.licence}</a>), mise en forme pour cette application.</p>}
        {saved && <div className="flex flex-wrap gap-2">
          <Button className="flex-auto" variant="secondary" onClick={() => commit([["recipes", s.id, { ...r, fav: !r.fav }]])}><HeartIcon className={cn(r.fav && "fill-current")} />{r.fav ? "Retirer des favoris" : "Mettre en favori"}</Button>
          <Button className="flex-auto" variant="secondary" onClick={() => set(openEdit(s.id))}><PencilIcon />Modifier</Button>
        </div>}
      </div>
    </ResponsiveSheet>
  )
}

function EditSheet({ s, set, close }: P<"edit">) {
  const [error, setError] = useState("")
  function save(e: FormEvent) {
    e.preventDefault()
    const name = s.name.trim(), servings = Math.round(num(s.serv))
    const ingredients = s.ing.split("\n").map(parseLine).filter((i): i is Ingredient => !!i)
    const bad = !name ? ["Donne un nom à la recette.", "f-name"] : servings < 1 ? ["Indique pour combien de personnes.", "f-serv"] : !ingredients.length ? ["Ajoute au moins un ingrédient.", "f-ing"] : null
    if (bad) { setError(bad[0]); document.getElementById(bad[1])?.focus(); return }
    const old = s.id ? view("recipes").get(s.id) : undefined
    const id = s.id ?? slug(name).slice(0, 60) + "-" + Date.now().toString(36)
    const steps = s.ste.split("\n").map((x) => x.trim().replace(/^\d+[.)]\s+/, "")).filter(Boolean)
    if (commit([["recipes", id, { fav: false, ...old, name, servings, minutes: Math.max(0, num(s.min)), cat: s.cat, ingredients, steps }]], "Recette enregistrée")) set(openRecipe(id))
  }
  return (
    <ResponsiveSheet title={s.id ? "Modifier la recette" : "Nouvelle recette"} locked onClose={close}>
      <form className={body} onSubmit={save} noValidate>
        <Field id="f-name" label="Nom"><Input id="f-name" className="bg-card" maxLength={120} value={s.name} onChange={(e) => set({ ...s, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="f-serv" label="Personnes"><Input id="f-serv" className="bg-card" inputMode="numeric" value={s.serv} onChange={(e) => set({ ...s, serv: e.target.value })} /></Field>
          <Field id="f-min" label="Minutes"><Input id="f-min" className="bg-card" inputMode="numeric" value={s.min} onChange={(e) => set({ ...s, min: e.target.value })} /></Field>
        </div>
        <Field id="f-cat" label="Type"><Pick id="f-cat" value={s.cat} options={same(CATS)} onChange={(cat) => set({ ...s, cat })} /></Field>
        <Field id="f-ing" label="Ingrédients, un par ligne"><Textarea id="f-ing" className="min-h-48 bg-card" placeholder={"200 g riz\n2 oignons\n1 c. à s. huile d’olive\nsel"} value={s.ing} onChange={(e) => set({ ...s, ing: e.target.value })} /></Field>
        <Field id="f-ste" label="Préparation, une étape par ligne"><Textarea id="f-ste" className="min-h-40 bg-card" value={s.ste} onChange={(e) => set({ ...s, ste: e.target.value })} /></Field>
        <Problem>{error}</Problem>
        <div className="flex gap-2">
          {s.id && <RedButton onClick={() => { if (commit([["recipes", s.id!, null]], `« ${s.name} » supprimée`)) close() }}><Trash2Icon />Supprimer</RedButton>}
          <Button className="flex-1">Enregistrer</Button>
        </div>
      </form>
    </ResponsiveSheet>
  )
}

function SlotSheet({ s, set, close }: P<"slot">) {
  const p = view("plan").get(s.slot), r = p?.recipeId ? view("recipes").get(p.recipeId) : undefined, date = s.slot.slice(0, 10), label = capital(slotName(s.slot))
  if (p && !s.change)
    return (
      <ResponsiveSheet title={r?.name ?? p.name} subtitle={slotName(s.slot)} onClose={close}>
        <div className={body}>
          {r && <>
            <div className="flex items-center gap-3"><Stepper value={num(p.servings) || 1} onChange={(n) => setMealServings(s.slot, n)} /><span className="text-muted-foreground">personnes</span></div>
            <Button onClick={() => set(openRecipe(p.recipeId!, num(p.servings) || 1, num(p.portion) || 1))}>Voir la recette</Button>
          </>}
          <div className="flex flex-wrap gap-2">
            <RedButton onClick={() => { if (setMeal(s.slot, null, "Repas retiré")) close() }}><Trash2Icon />Retirer</RedButton>
            <Button className="flex-auto" variant="secondary" onClick={() => set(openSlot(s.slot, true))}>Changer de plat</Button>
          </div>
        </div>
      </ResponsiveSheet>
    )
  const text = s.q.trim(), key = slug(text)
  const list = sortedRecipes().filter(([, x]) => !text || slug(x.name).includes(key))
  const more = key.length < 3 ? [] : [...ideas()].filter(([id, x]) => !view("recipes").has(id) && slug(x.name).includes(key)).slice(0, 12)
  return (
    <ResponsiveSheet title="Choisir un repas" subtitle={slotName(s.slot)} onClose={close}>
      <form className={body} onSubmit={(e) => { e.preventDefault(); if (text && setMeal(s.slot, { date, name: text.slice(0, 120), listed: false }, `${label} : ${text}`)) close() }}>
        <Field id="f-q" label="Chercher une recette, ou écrire autre chose"><Input id="f-q" className="bg-card" autoComplete="off" placeholder="Restaurant, restes…" value={s.q} onChange={(e) => set({ ...s, q: e.target.value })} /></Field>
        {text && <Button variant="secondary" className="h-auto min-h-11 whitespace-normal">Noter « {text} »</Button>}
        <ul>{[...list, ...more].map(([id, x], k) => (
          <li key={id} className="border-b">
            {k === list.length && <p className="pt-3 pb-1 font-semibold">Idées</p>}
            <Button type="button" variant="ghost" className="h-auto min-h-13 w-full justify-between px-2 text-left font-medium whitespace-normal" onClick={() => { if (keep(id) && setMeal(s.slot, { date, recipeId: id, name: x.name, servings: persons(), listed: false }, `${label} : ${x.name}`)) close() }}>
              <Pixel name={dishSprite(x.name)} size={36} /><span className="min-w-0 flex-1">{x.name}</span>{!!x.minutes && <span className="font-normal whitespace-nowrap text-muted-foreground">{num(x.minutes)} min</span>}
            </Button>
          </li>))}</ul>
      </form>
    </ResponsiveSheet>
  )
}

function PlanSheet({ s, set, close }: P<"plan">) {
  const r = view("recipes").get(s.id), slot = s.day + "_" + s.meal, taken = view("plan").get(slot)
  if (!r) return null
  const days = [...Array(14).keys()].map((k) => [iso(dayAt(k)), capital(frDate(dayAt(k), { weekday: "long", day: "numeric", month: "short" }))] as const)
  return (
    <ResponsiveSheet title="Planifier" subtitle={`${r.name}, ${s.n} pers.`} onClose={close}>
      <form className={body} onSubmit={(e) => { e.preventDefault(); if (setMeal(slot, { date: s.day, recipeId: s.id, name: r.name, servings: s.n, listed: false }, "Planifié : " + slotName(slot))) close() }}>
        <Field id="f-day" label="Jour"><Pick id="f-day" value={s.day} options={days} onChange={(day) => set({ ...s, day })} /></Field>
        <Field id="f-meal" label="Repas"><Pick id="f-meal" value={s.meal} options={[...MEALS]} onChange={(meal) => set({ ...s, meal })} /></Field>
        {taken && <p className="text-muted-foreground">Remplacera : {view("recipes").get(taken.recipeId ?? "")?.name ?? taken.name}</p>}
        <Button>Planifier</Button>
      </form>
    </ResponsiveSheet>
  )
}

function ShopSheet({ s, set, close }: P<"shop">) {
  const lines = shopLines(s.src), kept = lines.filter((l) => !s.skip.includes(l.id))
  function save(e: FormEvent) {
    e.preventDefault()
    const plan = view("plan")
    const meals = s.src.flatMap((x): Op[] => { const m = plan.get(x.key); return m ? [["plan", x.key, { ...m, listed: true }]] : [] })
    if (commit([...addOps(kept.flatMap((l) => l.all)), ...meals], kept.length + (kept.length > 1 ? " articles ajoutés" : " article ajouté"))) close()
  }
  return (
    <ResponsiveSheet title="Ajouter aux courses" subtitle="Décoche ce que tu as déjà chez toi." onClose={close}>
      <form className={body} onSubmit={save}>
        <ul>{lines.map((l) => {
          const on = !s.skip.includes(l.id)
          return (
            <li key={l.id} className="border-b"><label className="flex min-h-13 cursor-pointer items-center gap-3 py-1.5">
              <Checkbox checked={on} aria-label={capital(l.name)} onCheckedChange={(v) => set({ ...s, skip: v === true ? s.skip.filter((x) => x !== l.id) : [...s.skip, l.id] })} />
              <Pixel name={foodSprite(l.name)} size={36} className={cn(!on && "opacity-40")} />
              <span className={cn("min-w-0 flex-1 wrap-anywhere", !on && "text-muted-foreground")}>{capital(l.name)}</span>
              <b className={cn("font-pixel text-xl font-normal whitespace-nowrap", !on && "text-muted-foreground")}>{formatQty(l.qty, l.unit, true)}</b>
            </label></li>)
        })}</ul>
        <Button className="sticky bottom-0 h-13 text-[17px]">{kept.length ? "Ajouter à ma liste" : "J’ai déjà tout"}</Button>
      </form>
    </ResponsiveSheet>
  )
}

function ItemSheet({ s, set, close }: P<"item">) {
  const [error, setError] = useState("")
  const old = view("items").get(s.id)
  function save(e: FormEvent) {
    e.preventDefault()
    if (!old) return close()
    const name = s.name.trim(), v = s.qty.trim(), q = v ? toNumber(v) : null, u = s.unit === PIECE ? "" : s.unit
    if (!name) return setError("Donne un nom à l’article.")
    if (q !== null && !(q > 0)) return setError("La quantité doit être un nombre.")
    const [qty, unit] = q === null ? [null, u] : toBase(q, u), id = itemId({ name, unit }), before = total(old)
    // Quantité inchangée : on garde le lien avec les repas.
    const untouched = qty === before || (before !== null && qty !== null && Math.abs(qty - before) < 0.01 * Math.max(1, before))
    let parts: Record<string, number | null> = id === s.id && untouched ? old.parts : { m: qty }
    const ops: Op[] = []
    if (id !== s.id) {
      ops.push(["items", s.id, null])
      const other = view("items").get(id)
      if (other && !other.done) parts = { ...other.parts, m: other.parts?.m == null ? qty : num(other.parts.m) + num(qty) }
    }
    ops.push(["items", id, { name, unit, aisle: s.aisle, done: !!old.done, parts }])
    if (s.aisle !== old.aisle) ops.push(["settings", "aisles", { map: { ...view("settings").get("aisles")?.map, [slug(name)]: s.aisle } }])
    if (commit(ops, "Article modifié")) close()
  }
  return (
    <ResponsiveSheet title="Modifier l’article" locked onClose={close}>
      <form className={body} onSubmit={save} noValidate>
        <Field id="f-name" label="Nom"><Input id="f-name" className="bg-card" maxLength={120} value={s.name} onChange={(e) => set({ ...s, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="f-qty" label="Quantité"><Input id="f-qty" className="bg-card" inputMode="decimal" value={s.qty} onChange={(e) => set({ ...s, qty: e.target.value })} /></Field>
          <Field id="f-unit" label="Unité"><Pick id="f-unit" value={s.unit} options={[[PIECE, "à la pièce"], ...same(UNIT_NAMES)]} onChange={(unit) => set({ ...s, unit })} /></Field>
        </div>
        <Field id="f-aisle" label="Rayon"><Pick id="f-aisle" value={s.aisle} options={same(AISLES)} onChange={(aisle) => set({ ...s, aisle })} /></Field>
        <Problem>{error}</Problem>
        <div className="flex gap-2">
          <RedButton onClick={() => { if (commit([["items", s.id, null]], `« ${old?.name ?? s.name} » supprimé`)) close() }}><Trash2Icon />Supprimer</RedButton>
          <Button className="flex-1">Enregistrer</Button>
        </div>
      </form>
    </ResponsiveSheet>
  )
}

export function Sheets({ sheet, set, close }: { sheet: Sheet; set: (s: Sheet) => void; close: () => void }) {
  useStore()
  const p = { set, close }
  switch (sheet.t) {
    case "food": return <FoodSheet s={sheet} {...p} />
    case "account": return <AccountSheet close={close} />
    case "recipe": return <RecipeSheet s={sheet} {...p} />
    case "edit": return <EditSheet s={sheet} {...p} />
    case "slot": return <SlotSheet s={sheet} {...p} />
    case "plan": return <PlanSheet s={sheet} {...p} />
    case "shop": return <ShopSheet s={sheet} {...p} />
    case "item": return <ItemSheet s={sheet} {...p} />
  }
}
