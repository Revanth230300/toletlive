import { Link } from "wouter";
import { Heart, MapPin, Search } from "lucide-react";
import { useAuth } from "@clerk/react";
import { useGetShortlistProperties, getGetShortlistPropertiesQueryKey } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function CardSkeleton() {
  return (
    <div className="bg-card rounded-2xl overflow-hidden border border-border/60 shadow-sm">
      <Skeleton className="w-full aspect-[4/3]" />
      <div className="p-4 space-y-2.5">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
    </div>
  );
}

export default function ShortlistPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const { data: properties, isLoading } = useGetShortlistProperties({
    query: { queryKey: getGetShortlistPropertiesQueryKey(), enabled: !!isSignedIn, retry: false },
  });

  if (!isLoaded) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex flex-col items-center gap-5 text-center">
        <div className="h-20 w-20 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
          <Heart className="h-9 w-9 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Your shortlist awaits</h2>
          <p className="text-muted-foreground max-w-sm">
            Sign in to save properties you love and access them from any device.
          </p>
        </div>
        <Link href="/sign-in">
          <Button size="lg" className="rounded-full px-8">Sign In</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Shortlisted Properties</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex flex-col items-center gap-5 text-center">
        <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Heart className="h-9 w-9 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">No saved properties yet</h2>
          <p className="text-muted-foreground max-w-sm">
            Tap the heart icon on any property to save it here for easy access later.
          </p>
        </div>
        <Link href="/properties">
          <Button size="lg" className="rounded-full px-8 gap-2">
            <Search className="h-4 w-4" />
            Browse Properties
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Shortlisted Properties</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {properties.length} {properties.length === 1 ? "property" : "properties"} saved
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-3 py-1.5 rounded-full text-sm font-semibold">
          <Heart className="h-4 w-4 fill-primary" />
          {properties.length}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  );
}
