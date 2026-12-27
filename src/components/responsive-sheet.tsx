import { useSyncExternalStore, type ReactNode } from "react"
import { XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer"

const wide = window.matchMedia("(min-width: 640px)")
const useWide = () => useSyncExternalStore((l) => (wide.addEventListener("change", l), () => wide.removeEventListener("change", l)), () => wide.matches)

/* Le clavier du téléphone ne doit pas s'ouvrir tout seul : on place le focus sur la fenêtre. */
const focusPanel = (e: Event) => { e.preventDefault(); (e.currentTarget as HTMLElement | null)?.focus() }
const keepForToast = (e: Event) => { if ((e.target as Element | null)?.closest?.("[data-sonner-toaster]")) e.preventDefault() }

type Props = { title: string; subtitle?: string; locked?: boolean; onClose: () => void; children: ReactNode }
/** Fenêtre centrée sur ordinateur, tiroir sur téléphone. `locked` : seul un bouton la ferme (formulaires). */
export function ResponsiveSheet({ title, subtitle, locked = false, onClose, children }: Props) {
  const big = useWide()
  const Title = big ? DialogTitle : DrawerTitle, Description = big ? DialogDescription : DrawerDescription
  const inner = (
    <>
      <div className="flex shrink-0 items-start gap-2 px-5 pt-4 pb-3">
        <div className="min-w-0 flex-1 pt-1.5">
          <Title className="font-pixel text-[34px] leading-[0.95] font-normal wrap-anywhere">{title}</Title>
          <Description className={subtitle ? "mt-1 text-base first-letter:uppercase" : "sr-only"}>{subtitle ?? title}</Description>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Fermer" onClick={onClose}><XIcon /></Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">{children}</div>
    </>
  )
  if (big)
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent showCloseButton={false} tabIndex={-1} onOpenAutoFocus={focusPanel}
          onInteractOutside={(e) => { keepForToast(e.detail.originalEvent); if (locked || e.detail.originalEvent.defaultPrevented) e.preventDefault() }}
          className="flex max-h-[88dvh] flex-col gap-0 pxx overflow-hidden rounded-none border-0 p-0 sm:max-w-xl">
          {inner}
        </DialogContent>
      </Dialog>
    )
  return (
    <Drawer open dismissible={!locked} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent tabIndex={-1} className="outline-none" onOpenAutoFocus={focusPanel}>{inner}</DrawerContent>
    </Drawer>
  )
}
