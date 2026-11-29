import { createRoot } from "react-dom/client";
import "./styles.css";
import { Shell } from "./os/Shell";

createRoot(document.getElementById("root")!).render(<Shell />);
