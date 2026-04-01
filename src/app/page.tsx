import { createClient } from "@supabase/supabase-js";
import Worm from "@/components/Worm";

export const dynamic = "force-dynamic";

async function getRandomWormName(): Promise<string> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data } = await supabase.rpc("get_random_worm_name");
  return (data as string) ?? "Gusanito";
}

export default async function Home() {
  const name = await getRandomWormName();
  return (
    <main className="fixed inset-0 overflow-hidden bg-[#0a0a0f]">
      <Worm name={name} />
    </main>
  );
}
