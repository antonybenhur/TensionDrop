import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LazyMotion, domAnimation } from "motion/react";
import "./index.css";
import App from "./App.tsx";
import { bootstrapPlatform } from "./services/platform";
import { recoverBrowserRestore } from "./services/portability";

Promise.resolve().then(()=>recoverBrowserRestore()).then(bootstrapPlatform).then(()=>createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <App />
    </LazyMotion>
  </StrictMode>,
)).catch(()=>{
 const root=document.getElementById("root")!;
 root.textContent="Your desktop data could not be loaded. No records were reset. Close the app and preserve the app-data database before retrying or restoring a backup.";
});
