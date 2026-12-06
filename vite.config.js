import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// 카카오톡·인스타 링크 미리보기(og:image)는 절대 주소가 필요해서 빌드할 때 사이트 주소를 채워 넣습니다.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const site = (
    env.VITE_SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    env.CF_PAGES_URL ||
    env.URL || // Netlify
    ""
  ).replace(/\/$/, "");
  return {
    plugins: [
      react(),
      { name: "site-url", transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", site) },
    ],
  };
});
