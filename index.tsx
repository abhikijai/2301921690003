import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { createLogger } from "./middleware/logger";

const log = createLogger("index");
log.info("React app bootstrapping");

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
