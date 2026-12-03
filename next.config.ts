import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./app/[locale]/i18n-request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    // 100 para la foto de perfil y las imágenes de proyectos; 75 es el default de Next
    qualities: [75, 100],
  },
};

export default withNextIntl(nextConfig);
