import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  css: [
    "~/assets/css/main.css",
    // "devextreme/dist/css/dx.light.css",
    "swiper/css",
    "swiper/css/navigation",
    "swiper/css/pagination",
    "jsvectormap/dist/jsvectormap.css",
    "flatpickr/dist/flatpickr.css",
    "@fortawesome/fontawesome-svg-core/styles.css",
    "@fortawesome/fontawesome-free/css/all.min.css",
  ],
  build: {
    transpile: [
      "@fortawesome/vue-fontawesome",
      "@fortawesome/fontawesome-svg-core",
      "@fortawesome/free-brands-svg-icons",
    ],
  },
  plugins: [
    { src: "~/plugins/jsvectormap.client.ts", mode: "client" },
    { src: "~/plugins/fontawesome.client.ts", mode: "client" },
    { src: "~/plugins/signalr.client.ts", mode: "client" },
  ],
  app: {
    head: {
      script: [
        { src: "/stimulsoft/stimulsoft.reports.min.js"},
        { src: "/stimulsoft/stimulsoft.viewer.min.js"},
        { src: "/stimulsoft/stimulsoft.designer.min.js"},
        { src: "/stimulsoft/stimulsoft.blockly.editor.js"},
      ],
    },
  },
  devtools: { enabled: true },
  // ssr: true,
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["crypto-js"],
    },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_URL_API || "",
      urlhub: process.env.URL_HUB_API || "",
    },
  },
});
