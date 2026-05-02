import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useGetMyListings } from "@workspace/api-client-react";
import {
  Building2, Plus, Eye, MapPin, IndianRupee, Calendar,
  Home, CheckCircle2, Clock, ImageIcon, ArrowRight, LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function formatPrice(price: number): string {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ListingCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/50">
      <div className="flex flex-col sm:flex-row">
        <Skeleton className="w-full sm:w-40 h-40 sm:h-auto rounded-none shrink-0" />
        <CardContent className="p-4 flex-1 space-y-3">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

export default function MyListings() {
  const { user } = useUser();
  const { data, isLoading, isError, refetch } = useGetMyListings();

  const properties = data?.properties ?? [];
  const total = data?.total ?? 0;

  const totalViews = properties.reduce((sum, p) => sum + (p.viewCount ?? 0), 0);
  const forSale = properties.filter((p) => !p.forRent).length;
  const forRent = properties.filter((p) => p.forRent).length;
  const verified = properties.filter((p) => p.verified).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30 py-8 px-4 md:px-6">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">My Listings</h1>
            </div>
            <p className="text-muted-foreground text-sm">
              Welcome back, <span className="font-medium text-foreground">{user?.firstName ?? "there"}</span>
              {total > 0 && ` — you have ${total} active listing${total !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Link href="/post-property">
            <Button className="font-semibold shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Post New Property
            </Button>
          </Link>
        </div>

        {/* Stats row */}
        {!isLoading && total > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Listings", value: total, icon: Building2, color: "text-blue-600" },
              { label: "Total Views", value: totalViews.toLocaleString("en-IN"), icon: Eye, color: "text-emerald-600" },
              { label: "For Sale", value: forSale, icon: Home, color: "text-orange-500" },
              { label: "Verified", value: verified, icon: CheckCircle2, color: "text-green-600" },
            ].map(({ label, value, icon: Icon, color }) => (
              <Card key={label} className="border-border/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-xl font-bold leading-none">{value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <ListingCardSkeleton key={i} />)}
          </div>
        ) : isError ? (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-8 text-center">
              <p className="text-destructive font-medium mb-3">Failed to load your listings</p>
              <Button variant="outline" onClick={() => refetch()} size="sm">Try Again</Button>
            </CardContent>
          </Card>
        ) : total === 0 ? (
          <Card className="border-dashed border-2 border-border bg-transparent">
            <CardContent className="p-12 text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-lg font-semibold mb-2">No listings yet</h2>
              <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                Post your first property — it's free and takes less than 5 minutes.
              </p>
              <Link href="/post-property">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Post Your First Property
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {properties.map((property) => (
              <Card
                key={property.id}
                className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Thumbnail */}
                  <div className="relative w-full sm:w-44 h-44 sm:h-auto bg-muted shrink-0 overflow-hidden">
                    {property.images.length > 0 ? (
                      <img
                        src={`/api/storage${property.images[0]}`}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <ImageIcon className="h-8 w-8" />
                        <span className="text-xs">No photos</span>
                      </div>
                    )}
                    {property.images.length > 1 && (
                      <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                        +{property.images.length - 1} more
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <h3 className="font-semibold text-base leading-snug line-clamp-2 flex-1">
                          {property.title}
                        </h3>
                        <div className="flex gap-1.5 shrink-0 flex-wrap">
                          <Badge variant={property.forRent ? "secondary" : "default"} className="text-[11px]">
                            {property.forRent ? "For Rent" : "For Sale"}
                          </Badge>
                          {property.verified ? (
                            <Badge variant="outline" className="text-[11px] border-green-500 text-green-600 gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[11px] text-muted-foreground gap-1">
                              <Clock className="h-3 w-3" />
                              Pending
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{property.locality}, {property.city}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-4 text-sm flex-wrap">
                        <div className="flex items-center gap-1 font-semibold text-foreground">
                          <IndianRupee className="h-3.5 w-3.5 shrink-0" />
                          <span>{formatPrice(property.price)}</span>
                        </div>
                        <span className="text-muted-foreground">{property.bhk}</span>
                        <span className="text-muted-foreground">{property.area.toLocaleString("en-IN")} sq.ft</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground ml-auto">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {(property.viewCount ?? 0).toLocaleString("en-IN")} views
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(property.postedAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/50">
                      <div className="flex gap-1.5 text-xs text-muted-foreground flex-wrap">
                        <span className="px-2 py-0.5 bg-muted rounded-full">{property.propertyType}</span>
                        {property.furnishing && (
                          <span className="px-2 py-0.5 bg-muted rounded-full">{property.furnishing}</span>
                        )}
                        {property.images.length > 0 && (
                          <span className="px-2 py-0.5 bg-muted rounded-full">
                            {property.images.length} photo{property.images.length !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                      <Link href={`/properties/${property.id}`}>
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary shrink-0 gap-1 -mr-1">
                          View
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
