import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export async function UserMenu() {
  const session = await auth();

  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <span className="hidden sm:inline">{session?.user?.email}</span>
      <Button type="submit" variant="ghost" size="sm" aria-label="Se déconnecter" title="Se déconnecter">
        <LogOut />
      </Button>
    </form>
  );
}
