import { useState } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetMyListings,
  useDeleteProperty,
  useUpdatePropertyStatus,
  getGetMyListingsQueryKey,
} from "@workspace/api-client-react";
import {
  Building2, Plus, Eye, MapPin, IndianRupee, Calendar,
  Home, CheckCircle2, Clock, ImageIcon, ArrowRight,
  LayoutDashboard, Trash2, EyeOff, MoreVertical, Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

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

type DialogState =
  | { type: "none" }
  | { type: "delete"; id: number; title: string }
  | { type: "deactivate"; id: number; title: string }
  | { type: "reactivate"; id: number; title: string };

export default function MyListings() {
  const { user } = useUser();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useGetMyListings();
  const deleteProperty = useDeleteProperty();
  const updateStatus = useUpdatePropertyStatus();

  const [dialog, setDialog] = useState<DialogState>({ type: "none" });

  const properties = data?.properties ?? [];
  const total = data?.total ?? 0;
  const activeCount = properties.filter((p) => p.active).length;
  const totalViews = properties.reduce((sum, p) => sum + (p.viewCount ?? 0), 0);
  const forSale = properties.filter((p) => !p.forRent).length;
  const verified = properties.filter((p) => p.verified).length;

  const invalidate = () => qc.invalidateQueries({ queryKey: getGetMyListingsQueryKey() });

  const handleDelete = () => {
    if (dialog.type !== "delete") return;
    const { id, title } = dialog;
    setDialog({ type: "none" });
    deleteProperty.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Listing deleted", description: `"${title}" has been removed.` });
          invalidate();
        },
        onError: () =>
          toast({ variant: "destructive", title: "Delete failed", description: "Please try again." }),
      }
    );
  };

  const handleStatusChange = (active: boolean) => {
    if (dialog.type !== "deactivate" && dialog.type !== "reactivate") return;
    const { id, title } = dialog;
    setDialog({ type: "none" });
    updateStatus.mutate(
      { id, data: { active } },
      {
        onSuccess: () => {
          toast({
            title: active ? "Listing reactivated" : "Listing paused",
            description: active
              ? `"${title}" is now visible to buyers.`
              : `"${title}" is now hidden from search.`,
          });
          invalidate();
        },
        onError: () =>
          toast({ variant: "destructive", title: "Update failed", description: "Please try again." }),
      }
    );
  };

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
              Welcome back,{" "}
              <span className="font-medium text-foreground">{user?.firstName ?? "there"}</span>
              {total > 0 && ` — ${activeCount} active listing${activeCount !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Link href="/post-property">
            <Button className="font-semibold shadow-sm">
              <Plus className="mr-2 h-4 w-4" />
              Post New Property
            </Button>
          </Link>
        </div>

        {/* Stats */}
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
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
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
                className={`overflow-hidden border-border/50 shadow-sm transition-all ${
                  property.active
                    ? "hover:shadow-md"
                    : "opacity-60 border-dashed bg-muted/20"
                }`}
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
                    {!property.active && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <span className="bg-background/90 text-muted-foreground text-xs font-semibold px-2 py-1 rounded-md border border-border">
                          Inactive
                        </span>
                      </div>
                    )}
                    {property.images.length > 1 && property.active && (
                      <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                        +{property.images.length - 1} more
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-base leading-snug line-clamp-2 flex-1">
                          {property.title}
                        </h3>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Status badges */}
                          <div className="flex gap-1 flex-wrap justify-end">
                            {!property.active && (
                              <Badge variant="outline" className="text-[11px] text-amber-600 border-amber-400 gap-1">
                                <EyeOff className="h-3 w-3" />
                                Inactive
                              </Badge>
                            )}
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

                          {/* Actions menu */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem asChild>
                                <Link href={`/properties/${property.id}`} className="cursor-pointer">
                                  <ArrowRight className="mr-2 h-4 w-4" />
                                  View listing
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/edit-listing/${property.id}`} className="cursor-pointer">
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit listing
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {property.active ? (
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() =>
                                    setDialog({ type: "deactivate", id: property.id, title: property.title })
                                  }
                                >
                                  <EyeOff className="mr-2 h-4 w-4" />
                                  Pause listing
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() =>
                                    setDialog({ type: "reactivate", id: property.id, title: property.title })
                                  }
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  Reactivate
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600 focus:text-red-600 cursor-pointer"
                                onClick={() =>
                                  setDialog({ type: "delete", id: property.id, title: property.title })
                                }
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete listing
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      {/* Delete confirmation */}
      <AlertDialog
        open={dialog.type === "delete"}
        onOpenChange={(open) => { if (!open) setDialog({ type: "none" }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                "{dialog.type === "delete" ? dialog.title : ""}"
              </span>{" "}
              will be permanently removed. This cannot be undone and all associated data will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white focus:ring-red-600"
              onClick={handleDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pause confirmation */}
      <AlertDialog
        open={dialog.type === "deactivate"}
        onOpenChange={(open) => { if (!open) setDialog({ type: "none" }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pause this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                "{dialog.type === "deactivate" ? dialog.title : ""}"
              </span>{" "}
              will be hidden from search results and buyer enquiries. You can reactivate it anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleStatusChange(false)}>
              <EyeOff className="mr-2 h-4 w-4" />
              Pause listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reactivate confirmation */}
      <AlertDialog
        open={dialog.type === "reactivate"}
        onOpenChange={(open) => { if (!open) setDialog({ type: "none" }); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reactivate this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">
                "{dialog.type === "reactivate" ? dialog.title : ""}"
              </span>{" "}
              will become visible in search results and open to buyer enquiries again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleStatusChange(true)}>
              <Eye className="mr-2 h-4 w-4" />
              Reactivate listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
