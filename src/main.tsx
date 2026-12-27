import { createRoot } from "react-dom/client"
import App from "./App"
import { Login } from "./components/account"
import { Toaster } from "./components/ui/sonner"
import "./index.css"
import { useUid } from "./lib/account"
import { configured } from "./lib/firebase"

function Root() {
  const uid = useUid()
  if (!configured) return <p className="mx-auto max-w-[460px] px-4 py-10 text-lg">Le site est presque prêt : il reste à le relier à sa base de données.</p>
  if (uid === undefined) return <p role="status" className="p-4">Chargement…</p>
  return <>{uid ? <App uid={uid} /> : <Login />}<Toaster /></>
}
createRoot(document.getElementById("root")!).render(<Root />)
