import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Zap, LogOut, LayoutGrid, Compass, CalendarDays } from "lucide-react";

interface AppNavProps {
  showDashboard?: boolean;
}

export default function AppNav({ showDashboard = true }: AppNavProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="border-b border-border/30 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Zap className="h-6 w-6 text-primary" />
          <span className="font-display text-lg font-bold text-gradient-gold">FounderGo</span>
        </Link>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/gallery"><Compass className="mr-2 h-4 w-4" />Gallery</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/events"><CalendarDays className="mr-2 h-4 w-4" />Events</Link>
          </Button>
          {user && (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/my-cards"><LayoutGrid className="mr-2 h-4 w-4" />My Cards</Link>
              </Button>
              {showDashboard && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/dashboard">Generator</Link>
                </Button>
              )}
              <span className="text-sm text-muted-foreground hidden sm:inline">{user.email}</span>
              <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
          {!user && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
