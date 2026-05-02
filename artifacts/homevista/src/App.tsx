import { useEffect, useRef } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp, ClerkLoading, ClerkLoaded, Show, useClerk, useAuth } from "@clerk/react";
import { shadcn } from "@clerk/themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import Home from "@/pages/home";
import Properties from "@/pages/properties";
import PropertyDetail from "@/pages/property-detail";
import PostProperty from "@/pages/post-property";
import MyListings from "@/pages/my-listings";
import EditListing from "@/pages/edit-listing";
import Pricing from "@/pages/pricing";
import NotFound from "@/pages/not-found";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { ShortlistProvider } from "@/context/shortlist-context";
import ShortlistPage from "@/pages/shortlist";
import About from "@/pages/about";
import Projects from "@/pages/projects";
import PostProject from "@/pages/post-project";
import Refer from "@/pages/refer";
import { ReferBanner } from "@/components/refer-banner";

const queryClient = new QueryClient();

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string;

const clerkJSUrl = `${window.location.origin}${import.meta.env.BASE_URL}clerk.browser.js`;

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#00754A",
    colorForeground: "rgba(0,0,0,0.87)",
    colorMutedForeground: "rgba(0,0,0,0.58)",
    colorDanger: "#c82014",
    colorBackground: "#ffffff",
    colorInput: "#f9f9f9",
    colorInputForeground: "rgba(0,0,0,0.87)",
    colorNeutral: "#d6dbde",
    fontFamily: "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif",
    borderRadius: "50px",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-bold",
    socialButtonsBlockButtonText: "font-medium",
    formFieldLabel: "font-medium",
    footerActionLink: "font-semibold",
    logoBox: "flex justify-center py-2",
    logoImage: "h-10",
    formButtonPrimary: "font-semibold transition-all active:scale-95",
    footerAction: "bg-stone-50/50",
    formFieldRow: "",
    main: "",
  },
};

function AuthCardSkeleton() {
  return (
    <div className="w-[440px] max-w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-pulse">
      <div className="px-8 pt-8 pb-6 space-y-5">
        <div className="flex justify-center mb-2">
          <div className="h-10 w-32 bg-slate-200 rounded-lg" />
        </div>
        <div className="space-y-1 text-center">
          <div className="h-6 w-56 bg-slate-200 rounded mx-auto" />
          <div className="h-4 w-72 bg-slate-100 rounded mx-auto" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-10 bg-slate-100 rounded-lg w-full" />
          <div className="h-10 bg-slate-100 rounded-lg w-full" />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <div className="h-4 w-6 bg-slate-100 rounded" />
          <div className="flex-1 h-px bg-slate-200" />
        </div>
        <div className="space-y-2">
          <div className="h-10 bg-slate-100 rounded-lg w-full" />
          <div className="h-10 bg-slate-100 rounded-lg w-full" />
        </div>
        <div className="h-11 bg-primary/10 rounded-lg w-full" />
      </div>
      <div className="bg-slate-50/50 px-8 py-4 flex justify-center">
        <div className="h-4 w-48 bg-slate-100 rounded" />
      </div>
    </div>
  );
}

function SignInPage() {
  const redirectUrl = new URLSearchParams(window.location.search).get("redirect_url") ?? undefined;
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4" style={{ backgroundColor: "#f2f0eb" }}>
      <ClerkLoading>
        <AuthCardSkeleton />
      </ClerkLoading>
      <ClerkLoaded>
        <SignIn
          routing="path"
          path={`${basePath}/sign-in`}
          signUpUrl={`${basePath}/sign-up`}
          forceRedirectUrl={redirectUrl}
        />
      </ClerkLoaded>
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4" style={{ backgroundColor: "#f2f0eb" }}>
      <ClerkLoading>
        <AuthCardSkeleton />
      </ClerkLoading>
      <ClerkLoaded>
        <SignUp
          routing="path"
          path={`${basePath}/sign-up`}
          signInUrl={`${basePath}/sign-in`}
        />
      </ClerkLoaded>
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { isLoaded, isSignedIn } = useAuth();
  const [location] = useLocation();

  if (!isLoaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    const returnUrl = encodeURIComponent(location);
    return <Redirect to={`${basePath}/sign-in?redirect_url=${returnUrl}`} />;
  }

  return <Component />;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const { getToken } = useAuth();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    setAuthTokenGetter(null);
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  return null;
}

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <ReferBanner />
      <main className="flex-1 pb-16 md:pb-0">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/properties" component={Properties} />
          <Route path="/properties/:id" component={PropertyDetail} />
          <Route path="/post-property">
            {() => <ProtectedRoute component={PostProperty} />}
          </Route>
          <Route path="/my-listings">
            {() => <ProtectedRoute component={MyListings} />}
          </Route>
          <Route path="/edit-listing/:id">
            {() => <ProtectedRoute component={EditListing} />}
          </Route>
          <Route path="/shortlist" component={ShortlistPage} />
          <Route path="/pricing" component={Pricing} />
          <Route path="/about" component={About} />
          <Route path="/projects" component={Projects} />
          <Route path="/post-project">
            {() => <ProtectedRoute component={PostProject} />}
          </Route>
          <Route path="/refer" component={Refer} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {...({ __internal_clerkJSUrl: clerkJSUrl } as any)}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back to tolet.live",
            subtitle: "Sign in to manage your listings and saved properties",
          },
        },
        signUp: {
          start: {
            title: "Join tolet.live",
            subtitle: "Find and list properties across India",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <ShortlistProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </ShortlistProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="tolet-live-theme">
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
    </ThemeProvider>
  );
}

export default App;
