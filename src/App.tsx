import { useEffect, useRef, useState } from "react"
import { CircleUserRoundIcon } from "lucide-react"
import { Hero, Pixel } from "@/components/pixel"
import { Home } from "@/components/home"
import { QuizFlow } from "@/components/quiz"
import { Recipes } from "@/components/recipes"
import { Sheets } from "@/components/sheets"
import { ShoppingList } from "@/components/shopping-list"
import { Button } from "@/components/ui/button"
import { Track } from "@/components/track"
import { Week } from "@/components/week"
import { commit, connect, ready, status, useStore, view } from "@/lib/store"
import { loadIdeas } from "@/lib/ideas"
import { emptyUi, openEdit, openFood, openItem, openQuiz, openRecipe, openShop, openSlot, type Sheet, type Ui } from "@/lib/ui-state"
import { cn } from "@/lib/utils"

const TABS = [["accueil", "Accueil", "house"], ["courses", "Courses", "crate"], ["semaine", "Semaine", "crepe"], ["suivi", "Suivi", "apple"], ["recettes", "Recettes", "pot"]] as const
const ACTIVE = "press bg-[#f9bf4b] text-[#4a2414] hover:bg-[#f9bf4b]"
const current = () => { const h = location.hash.slice(1); return TABS.some(([t]) => t === h) ? h : "accueil" }

/** `uid` : la personne connectée. */
export default function App({ uid }: { uid: string }) {
  useStore()
  const [ui, setUi] = useState<Ui>(emptyUi)
  const [tab, setTab] = useState(current)
  const latest = useRef(ui)
  latest.current = ui
  const patch = (p: Partial<Ui>) => setUi((u) => ({ ...u, ...p }))
  const main = useRef<HTMLElement>(null), opener = useRef<Element | null>(null)
  function setSheet(sheet: Sheet | null) {
    if (sheet && !latest.current.sheet) opener.current = document.activeElement
    patch({ sheet })
  }
  // À la fermeture d'une fenêtre, le clavier repart d'où il était.
  const open = !!ui.sheet
  useEffect(() => {
    if (open || !opener.current) return
    const from = opener.current as HTMLElement, t = setTimeout(() => (from.isConnected && from !== document.body ? from : main.current)?.focus({ preventScroll: true }), 50)
    opener.current = null
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    void connect(uid)
    void loadIdeas()
    const onHash = () => { setTab(current()); scrollTo(0, 0) }
    const onShow = () => { if (!document.hidden) setUi((u) => ({ ...u })) } // le jour a pu changer
    addEventListener("hashchange", onHash)
    document.addEventListener("visibilitychange", onShow)
    return () => { removeEventListener("hashchange", onHash); document.removeEventListener("visibilitychange", onShow) }
  }, [uid])

  // Première ouverture : personne n'a encore répondu ni remis à plus tard.
  const isNew = ready() && !view("settings").has("profile")
  useEffect(() => { if (isNew && !latest.current.quiz) patch({ quiz: openQuiz() }) }, [isNew])
  function startQuiz() { patch({ quiz: openQuiz() }); scrollTo(0, 0) }
  function leaveQuiz() {
    if (!view("settings").has("profile")) commit([["settings", "profile", { later: true }]])
    patch({ quiz: null })
  }

  const note = status()
  return (
    <>
      <Button className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:h-11 focus:px-4" onClick={() => main.current?.focus()}>Aller au contenu</Button>
      <header className="bg-sky pt-[env(safe-area-inset-top,0px)] text-sky-ink">
        <Hero title="Food Tracker" small={tab !== "accueil" || !!ui.quiz} />
        <div className="lg:bg-(--nav) lg:text-white">
          <div className="mx-auto flex max-w-[1000px] items-center gap-4 px-4 lg:py-2">
            <nav aria-label="Sections" className={cn("fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 bg-(--nav) p-2 pb-[calc(8px+env(safe-area-inset-bottom,0px))] text-white lg:static", ui.quiz && "max-lg:hidden", "lg:flex lg:flex-1 lg:gap-2 lg:bg-transparent lg:p-0")}>
              {TABS.map(([t, label, sprite]) => {
                const on = tab === t
                return (
                  <a key={t} href={"#" + t} onClick={() => ui.quiz && leaveQuiz()} aria-current={on ? "page" : undefined}
                    className={cn("px flex flex-col items-center justify-center gap-1 py-1.5 font-pixel text-xl leading-none outline-none hover:bg-white/10 max-[400px]:text-lg max-[340px]:text-base lg:flex-row lg:gap-2.5 lg:px-5 lg:py-2 lg:text-2xl", on && ACTIVE)}>
                    <Pixel name={sprite} size={24} />{label}
                  </a>
                )
              })}
            </nav>
            <Button variant="ghost" className="hover:bg-white/10 hover:text-white max-lg:hidden" onClick={() => setSheet({ t: "account" })}><CircleUserRoundIcon />Mon compte</Button>
          </div>
        </div>
      </header>
      <p role="status" className="mx-auto max-w-[1000px] px-4 pt-3 font-medium text-primary empty:hidden">{note}</p>
      {ui.quiz && <main ref={main} tabIndex={-1} className="outline-none"><QuizFlow q={ui.quiz} set={(quiz) => patch({ quiz })} close={leaveQuiz} done={(off) => { patch({ quiz: null, off, day: null }); location.hash = "courses" }} /></main>}
      <main ref={ui.quiz ? undefined : main} tabIndex={-1} className={cn("outline-none mx-auto max-w-[1000px] px-4 pt-6 pb-36 lg:pt-8 lg:pb-14", ui.quiz && "hidden")}>
        <section aria-label="Accueil" hidden={tab !== "accueil"}><Home onFood={(...a) => setSheet(openFood(...a))} onSlot={(s) => setSheet(openSlot(s))} onQuiz={startQuiz} onAccount={() => setSheet({ t: "account" })} /></section>
        <section aria-label="Liste de courses" hidden={tab !== "courses"} className="mx-auto max-w-[760px]">
          <ShoppingList text={ui.add} onText={(add) => patch({ add })} onEdit={(id) => setSheet(openItem(id))} />
        </section>
        <section aria-label="Repas de la semaine" hidden={tab !== "semaine"}>
          <Week off={ui.off} day={ui.day} onDay={(day) => patch({ day })} onOff={(off) => patch({ off, day: null })} onSlot={(s) => setSheet(openSlot(s))} onShop={(s) => setSheet(openShop(s))} onQuiz={startQuiz} />
        </section>
        <section aria-label="Suivi du jour" hidden={tab !== "suivi"}>
          <Track ago={ui.ago} onAgo={(ago) => patch({ ago })} onSlot={(s) => setSheet(openSlot(s))} onFood={(...a) => setSheet(openFood(...a))} onQuiz={startQuiz} />
        </section>
        <section aria-label="Recettes" hidden={tab !== "recettes"}>
          <Recipes from={ui.from} onFrom={(from) => patch({ from, cat: "" })} q={ui.rq} cat={ui.cat} onQ={(rq) => patch({ rq })} onCat={(cat) => patch({ cat })} onOpen={(id) => setSheet(openRecipe(id))} onNew={() => setSheet(openEdit())} />
        </section>
      </main>
      {ui.sheet && <Sheets sheet={ui.sheet} set={setSheet} close={() => setSheet(null)} />}
    </>
  )
}
