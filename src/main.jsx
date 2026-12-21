import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"

import "bootstrap/dist/css/bootstrap.min.css"
import "bootstrap/dist/js/bootstrap.bundle.min.js"
import "bootstrap-icons/font/bootstrap-icons.css"
import "./assets/css/style.css"

import { HutangProvider } from "./context/HutangContext"
import App from "./App"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <HutangProvider>
        <App />
      </HutangProvider>
    </BrowserRouter>
  </StrictMode>
)