import Game from "../src/client/Game";
import { config } from "../src/config/env";
export const dynamic = "force-dynamic";
export default function Page() {
  const settings = config();
  return <Game settings={settings} />;
}
