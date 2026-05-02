import { Link } from "wouter";
import { MapPin, Maximize, ShieldCheck } from "lucide-react";
import { formatIndianCurrency, formatArea } from "@/lib/format";
import { Property } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const imageUrl = property.images[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  return (
    <Card className="overflow-hidden group flex flex-col hover:shadow-lg transition-all duration-300 border-border/50 bg-card">
      <Link href={`/properties/${property.id}`} className="relative aspect-[4/3] block overflow-hidden">
        <img 
          src={imageUrl} 
          alt={property.title} 
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <Badge className="bg-primary/90 text-primary-foreground font-semibold uppercase tracking-wide px-2.5 py-1 backdrop-blur-sm">
            {property.forRent ? "For Rent" : "For Sale"}
          </Badge>
        </div>
        {property.verified && (
          <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="bg-white/90 text-emerald-700 font-semibold px-2 py-1 shadow-sm backdrop-blur-sm border-none flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </Badge>
          </div>
        )}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
          <h3 className="text-white font-bold text-xl truncate drop-shadow-md">
            {formatIndianCurrency(property.price)}
          </h3>
          <p className="text-white/90 text-sm font-medium drop-shadow-sm mt-0.5 truncate">
            {property.bhk} • {property.propertyType}
          </p>
        </div>
      </Link>
      
      <CardContent className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <Link href={`/properties/${property.id}`} className="group-hover:text-primary transition-colors line-clamp-2 font-medium text-foreground leading-snug">
            {property.title}
          </Link>
        </div>
        
        <div className="flex items-center text-muted-foreground text-sm gap-1.5 truncate">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">{property.locality}, {property.city}</span>
        </div>

        <div className="flex items-center gap-4 mt-auto pt-3 border-t">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Maximize className="h-4 w-4" />
            <span className="font-medium text-foreground">{formatArea(property.area)}</span>
          </div>
          {property.furnishing && (
            <div className="text-sm font-medium text-foreground ml-auto bg-muted px-2 py-0.5 rounded-md">
              {property.furnishing}
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 gap-3">
        <Button variant="outline" className="w-full flex-1" asChild>
          <Link href={`/properties/${property.id}`}>Details</Link>
        </Button>
        <Button className="w-full flex-1">Contact</Button>
      </CardFooter>
    </Card>
  );
}
