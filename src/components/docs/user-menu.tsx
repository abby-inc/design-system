import { connection } from "next/server";
import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import { IconButton } from "@/components/ui/icon-button";

export async function UserMenu() {
  // auth() tire des valeurs aléatoires : on attend la requête pour ne pas le lancer au prérendu.
  await connection();
  const session = await auth();

  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
      className="flex items-center gap-2 text-body-sm text-muted-foreground"
    >
      <span className="hidden sm:inline">{session?.user?.email}</span>
      <IconButton type="submit" size="sm" aria-label="Se déconnecter" icon={<LogOut />} />
    </form>
  );
}
