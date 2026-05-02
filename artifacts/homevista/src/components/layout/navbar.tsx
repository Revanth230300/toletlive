import { Link, useLocation } from "wouter";
import { Building2, Search, Heart, User, Menu, Moon, Sun, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="hidden font-bold sm:inline-block text-xl tracking-tight text-primary">
              HomeVista
            </span>
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link
              href="/properties?forRent=false"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.includes("/properties") && !location.includes("forRent=true")
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              Buy
            </Link>
            <Link
              href="/properties?forRent=true"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.includes("forRent=true") ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Rent
            </Link>
            <Link
              href="/projects"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Projects
            </Link>
            <Link
              href="/agents"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Agents
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="text-muted-foreground hover:text-foreground"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Link href="/post-property">
              <Button variant="default" className="font-semibold shadow-sm">
                <Plus className="mr-2 h-4 w-4" />
                Post Property <span className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] uppercase">FREE</span>
              </Button>
            </Link>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <User className="h-5 w-5" />
            </Button>
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 py-6">
                <Link href="/" className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <Building2 className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <span className="font-bold text-xl tracking-tight text-primary">HomeVista</span>
                </Link>
                <nav className="flex flex-col gap-4">
                  <Link href="/properties?forRent=false" className="text-lg font-medium">
                    Buy Property
                  </Link>
                  <Link href="/properties?forRent=true" className="text-lg font-medium">
                    Rent Property
                  </Link>
                  <Link href="/post-property" className="text-lg font-medium text-primary">
                    Post Property (Free)
                  </Link>
                  <div className="h-px bg-border my-2" />
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-medium">Dark Mode</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                    >
                      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    </Button>
                  </div>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
