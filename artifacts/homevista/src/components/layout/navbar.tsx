import { Link, useLocation } from "wouter";
import { Building2, User, Menu, Moon, Sun, Plus, LogOut, Heart, LayoutDashboard, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useUser, useClerk, Show } from "@clerk/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Navbar() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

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
              href="/pricing"
              className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                location === "/pricing" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="text-muted-foreground hover:text-foreground hidden md:flex"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Link href="/post-property">
            <Button variant="default" className="hidden md:flex font-semibold shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Post Property{" "}
              <span className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] uppercase">
                FREE
              </span>
            </Button>
          </Link>

          {/* Auth area */}
          <Show when="signed-out">
            <Link href="/sign-in">
              <Button variant="ghost" size="sm" className="hidden md:flex gap-1 text-muted-foreground hover:text-foreground">
                <User className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
          </Show>

          <Show when="signed-in">
            {isLoaded && user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="hidden md:flex rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.imageUrl} alt={user.fullName ?? ""} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                        {(user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.primaryEmailAddress?.emailAddress}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/my-listings" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      My Listings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/properties" className="cursor-pointer">
                      <Heart className="mr-2 h-4 w-4" />
                      Saved Properties
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 focus:text-red-600 cursor-pointer"
                    onClick={() => signOut({ redirectUrl: `${basePath}/` })}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </Show>

          {/* Mobile menu */}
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

                <Show when="signed-in">
                  {isLoaded && user && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.imageUrl} alt={user.fullName ?? ""} />
                        <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                          {(user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{user.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                          {user.primaryEmailAddress?.emailAddress}
                        </p>
                      </div>
                    </div>
                  )}
                </Show>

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
                  <Link href="/pricing" className="text-lg font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    Pricing & Plans
                  </Link>
                  <Show when="signed-in">
                    <Link href="/my-listings" className="text-lg font-medium">
                      My Listings
                    </Link>
                  </Show>

                  <Show when="signed-out">
                    <Link href="/sign-in" className="text-lg font-medium text-primary">
                      Sign In
                    </Link>
                  </Show>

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

                  <Show when="signed-in">
                    <Button
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => signOut({ redirectUrl: `${basePath}/` })}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </Show>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
