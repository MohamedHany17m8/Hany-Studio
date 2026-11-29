import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { studioOs } from "./server/plugin";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");   // the video production kit

export default defineConfig({
  plugins: [react(), tailwindcss(), studioOs(root)],
  server: { fs: { allow: [here] }, watch: { ignored: ["**/video-projects/**", "**/references/**", "**/captures/**", "**/library/**"] } },
});
