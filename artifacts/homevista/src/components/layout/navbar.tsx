import { Link, useLocation } from "wouter";
import { User, Menu, Moon, Sun, Plus, LogOut, Heart, LayoutDashboard, Sparkles } from "lucide-react";
import { LogoIcon } from "@/components/layout/logo-icon";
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
    <header
      className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.10), 0 2px 2px rgba(0,0,0,0.06), 0 0 2px rgba(0,0,0,0.07)" }}
    >
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center"
              style={{ backgroundColor: "#006241", borderRadius: "8px" }}
            >
              <LogoIcon className="h-5 w-5" />
            </div>
            <span className="hidden font-bold sm:inline-block text-xl" style={{ color: "#006241", letterSpacing: "-0.02em" }}>
              tolet.live
            </span>
          </Link>

          <nav className="hidden md:flex gap-6">
            {[
              { href: "/properties?forRent=false", label: "Buy", active: location.includes("/properties") && !location.includes("forRent=true") },
              { href: "/properties?forRent=true", label: "Rent", active: location.includes("forRent=true") },
              { href: "/projects", label: "Projects", active: location.startsWith("/projects") },
              { href: "/about", label: "About", active: location === "/about" },
            ].map(({ href, label, active }) => (
              <Link
                key={label}
                href={href}
                className="text-sm font-medium transition-colors"
                style={{
                  color: active ? "#006241" : "rgba(0,0,0,0.58)",
                  letterSpacing: "-0.01em",
                }}
              >
                {label}
              </Link>
            ))}
            <Link
              href="/pricing"
              className="text-sm font-medium transition-colors flex items-center gap-1"
              style={{
                color: location === "/pricing" ? "#006241" : "rgba(0,0,0,0.58)",
                letterSpacing: "-0.01em",
              }}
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
            className="hidden md:flex"
            style={{ color: "rgba(0,0,0,0.58)" }}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Link href="/post-property">
            <Button
              className="hidden md:flex font-semibold text-sm"
              style={{
                backgroundColor: "#00754A",
                color: "#ffffff",
                border: "1px solid #00754A",
                borderRadius: "50px",
                padding: "7px 16px",
                letterSpacing: "-0.01em",
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Post Property{" "}
              <span className="ml-1.5 rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                FREE
              </span>
            </Button>
          </Link>

          <Show when="signed-out">
            <Link href="/sign-in">
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:flex gap-1.5 text-sm font-semibold"
                style={{
                  color: "rgba(0,0,0,0.87)",
                  border: "1px solid rgba(0,0,0,0.87)",
                  borderRadius: "50px",
                  padding: "7px 16px",
                  letterSpacing: "-0.01em",
                }}
              >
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
                      <AvatarFallback
                        className="text-white text-xs font-bold"
                        style={{ backgroundColor: "#006241" }}
                      >
                        {(user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "")}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52" style={{ backgroundColor: "#f9f9f9" }}>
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
                    className="cursor-pointer"
                    style={{ color: "#c82014" }}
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
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: "#006241" }}>
                    <LogoIcon className="h-5 w-5" />
                  </div>
                  <span className="font-bold text-xl" style={{ color: "#006241" }}>tolet.live</span>
                </Link>

                <Show when="signed-in">
                  {isLoaded && user && (
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.imageUrl} alt={user.fullName ?? ""} />
                        <AvatarFallback className="text-white font-bold" style={{ backgroundColor: "#006241" }}>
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
                  {[
                    { href: "/properties?forRent=false", label: "Buy Property" },
                    { href: "/properties?forRent=true", label: "Rent Property" },
                    { href: "/post-property", label: "Post Property (Free)", accent: true },
                  ].map(({ href, label, accent }) => (
                    <Link
                      key={label}
                      href={href}
                      className="text-lg font-medium"
                      style={{ color: accent ? "#00754A" : undefined }}
                    >
                      {label}
                    </Link>
                  ))}

                  <Link href="/pricing" className="text-lg font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: "#cba258" }} />
                    Pricing & Plans
                  </Link>

                  <Link href="/about" className="text-lg font-medium">
                    About Us
                  </Link>

                  <Show when="signed-in">
                    <Link href="/my-listings" className="text-lg font-medium">
                      My Listings
                    </Link>
                  </Show>

                  <Show when="signed-out">
                    <Link href="/sign-in" className="text-lg font-medium" style={{ color: "#00754A" }}>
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
                      style={{ color: "#c82014", borderColor: "#f5c6c2" }}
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
