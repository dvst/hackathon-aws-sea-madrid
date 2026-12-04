import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Un único index.html en dist/: se abre sin servidor y se sube a S3 tal cual.
export default defineConfig({ plugins: [react(), viteSingleFile()] });
