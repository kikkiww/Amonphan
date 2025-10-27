// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   optimizeDeps: {
//     exclude: ["pdfjs-dist"],
//   },
// });
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// ✅ ตั้งค่า proxy เพื่อเชื่อม React (5173) กับ Slim (localhost/worky)
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ["pdfjs-dist"],
  },
  server: {
    proxy: {
      "/worky": {
        target: "http://localhost", // ชี้ไปยัง backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
