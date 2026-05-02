import { Link, useLocation } from "wouter";
import { Home, Heart, Plus, MessageSquare, User } from "lucide-react";
import { Show, useAuth } from "@clerk/react";

export function BottomNav() {
  const [location] = useLocation();
  const { isSignedIn } = useAuth();

  const active = (path: string) =>
    path === "/" ? location === "/" : location.startsWith(path);

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-background/95 backdrop-blur border-t border-border/60 pb-safe">
      <div className="flex items-end justify-around px-2 pt-1 pb-2">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active("/") ? "text-primary" : "text-muted-foreground"}`}
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>

        <Link
          href="/shortlist"
          className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active("/shortlist") ? "text-primary" : "text-muted-foreground"}`}
        >
          <Heart className={`h-5 w-5 ${active("/shortlist") ? "fill-primary" : ""}`} />
          <span className="text-[10px] font-medium">Shortlist</span>
        </Link>

        <Link href="/post-property" className="flex flex-col items-center gap-0.5 px-2 -mt-3">
          <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
            <Plus className="h-6 w-6 text-white" />
          </div>
          <span className="text-[10px] font-medium text-muted-foreground mt-1">Post</span>
        </Link>

        <Show when="signed-in">
          <Link
            href="/my-listings"
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active("/my-listings") ? "text-primary" : "text-muted-foreground"}`}
          >
            <MessageSquare className="h-5 w-5" />
            <span className="text-[10px] font-medium">My Listings</span>
          </Link>
        </Show>
        <Show when="signed-out">
          <div className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-muted-foreground`}>
            <MessageSquare className="h-5 w-5" />
            <span className="text-[10px] font-medium">My Listings</span>
          </div>
        </Show>

        <Link
          href={isSignedIn ? "/my-listings" : "/sign-in"}
          className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active("/sign-in") ? "text-primary" : "text-muted-foreground"}`}
        >
          <User className="h-5 w-5" />
          <span className="text-[10px] font-medium">Profile</span>
        </Link>
      </div>
    </nav>
  );
}
