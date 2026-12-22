import "./styles.css";
import "./mvp.css";
import "./account.css";

export const metadata = {
  title: "118 · Think beyond the obvious.",
  description: "118 · Piensa más allá de lo evidente.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
