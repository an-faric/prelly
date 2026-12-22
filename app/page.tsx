import { Atlas } from "../src/ui/Atlas";
import { Connected } from "../src/cloud/Connected";

export default function Page() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return <Atlas/>;
  if (!url || !key?.startsWith("sb_publishable_") ||
      !/^https:\/\/[^/]+\/?$|^http:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(url))
    throw new Error("Set a Supabase URL and an sb_publishable_ key");
  return <Connected url={url} publicKey={key} google={process.env.NEXT_PUBLIC_GOOGLE_LOGIN==="true"}/>;
}
