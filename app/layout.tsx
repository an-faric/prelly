import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/silkscreen/latin-400.css";
import "@fontsource/silkscreen/latin-700.css";
import "./globals.css";
export const metadata = {
  title: "211 · Once Metros",
  description: "Cinco penaltis, 211 federaciones. El reto diario de fútbol.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
