import { Toaster as Sonner, type ToasterProps } from "sonner"

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      duration={5000}
      visibleToasts={1}
      mobileOffset={{ bottom: "calc(84px + env(safe-area-inset-bottom, 0px))" }}
      className="pointer-events-auto"
      toastOptions={{
        classNames: {
          toast: "!bg-foreground !text-background !border-0 !font-sans !text-base !rounded-none",
          actionButton: "!bg-[#f9bf4b] !text-[#4a2414] !h-9 !px-3 !text-base !font-semibold !rounded-none",
        },
      }}
      {...props}
    />
  )
}
