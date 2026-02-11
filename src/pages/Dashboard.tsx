import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Zap, LogOut } from "lucide-react";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/30 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-gradient-gold">FounderGo</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="container py-16 text-center">
        <h1 className="font-display text-3xl font-bold mb-4">
          Welcome, <span className="text-gradient-gold">Builder</span>
        </h1>
        <p className="text-muted-foreground mb-8">
          Your card engine is ready. Start by setting up your profile.
        </p>
        <Button className="font-display shadow-gold">
          Generate Your Card
        </Button>
      </main>
    </div>
  );
}
