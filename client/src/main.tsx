import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";

const root = document.getElementById("root")!;
// Página que veio renderizada do servidor (server/ssr.ts): o React assume o HTML pronto em vez de redesenhar
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
