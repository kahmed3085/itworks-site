import { defineConfig } from "vite";
import { resolve } from "path";

// Multi-page build. `base` is set to "./" so the built site works both at a
// domain root AND under a GitHub Pages project subpath (username.github.io/repo/).
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        services: resolve(__dirname, "services.html"),
        about: resolve(__dirname, "about.html"),
        caseStudies: resolve(__dirname, "case-studies.html"),
        contact: resolve(__dirname, "contact.html"),
      },
    },
  },
});
