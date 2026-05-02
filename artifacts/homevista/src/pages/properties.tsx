import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Filter, SlidersHorizontal, MapPin, Building2, Search, X } from "lucide-react";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { formatIndianCurrency } from "@/lib/format";

const CITIES = [
  // Tier 1 — Major metros
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi NCR", "Hyderabad", "Kolkata", "Mumbai", "Pune",
  // Tier 2 — State capitals & large cities
  "Agartala", "Agra", "Ajmer", "Aligarh", "Allahabad", "Alwar", "Amravati", "Amritsar",
  "Asansol", "Aurangabad", "Bareilly", "Bhagalpur", "Bhavnagar", "Bhilai", "Bhilwara",
  "Bhopal", "Bhubaneswar", "Bikaner", "Bilaspur", "Bokaro", "Chandigarh", "Coimbatore",
  "Cuttack", "Davanagere", "Dehradun", "Dhule", "Durgapur", "Erode", "Faridabad",
  "Gaya", "Ghaziabad", "Gorakhpur", "Gulbarga", "Guntur", "Gurugram", "Guwahati",
  "Gwalior", "Howrah", "Hubli-Dharwad", "Indore", "Jabalpur", "Jaipur", "Jalgaon",
  "Jalandhar", "Jammu", "Jamnagar", "Jamshedpur", "Jhansi", "Jodhpur", "Kakinada",
  "Kanpur", "Karnal", "Kochi", "Kolhapur", "Kollam", "Kozhikode", "Kota", "Kurnool",
  "Latur", "Ludhiana", "Lucknow", "Madurai", "Mangaluru", "Mathura", "Meerut",
  "Moradabad", "Muzaffarpur", "Mysuru", "Nagpur", "Nagercoil", "Nanded", "Nashik",
  "Navi Mumbai", "Nellore", "Nizamabad", "Noida", "Panipat", "Patna", "Patiala",
  "Prayagraj", "Raipur", "Rajahmundry", "Rajkot", "Ranchi", "Raurkela", "Rohtak",
  "Salem", "Saharanpur", "Shimla", "Shimoga", "Siliguri", "Solapur", "Srinagar",
  "Surat", "Thiruvananthapuram", "Thrissur", "Tiruchirappalli", "Tirunelveli",
  "Tirupati", "Tiruppur", "Tumkur", "Udaipur", "Ujjain", "Vadodara", "Varanasi",
  "Vellore", "Vijayawada", "Visakhapatnam", "Warangal",
];
const PROPERTY_TYPES = ["Flat/Apartment", "Villa", "Independent House", "Plot", "Builder Floor", "Studio Apartment", "Penthouse", "PG"];
const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "4+ BHK"];

export default function Properties() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  // Parse initial filters from URL
  const initialForRent = searchParams.get("forRent") === "true";
  const initialCity = searchParams.get("city") || "";
  const initialType = searchParams.get("type") || "";

  const [filters, setFilters] = useState({
    forRent: initialForRent ? "true" : "false",
    city: initialCity,
    type: initialType,
    bhk: "",
    minPrice: 0,
    maxPrice: 50000000,
    verified: false,
  });

  const [activeFilters, setActiveFilters] = useState({ ...filters });

  const { data: propertiesData, isLoading } = useListProperties({
    forRent: activeFilters.forRent === "true",
    city: activeFilters.city || undefined,
    type: activeFilters.type || undefined,
    bhk: activeFilters.bhk || undefined,
    minPrice: activeFilters.minPrice > 0 ? activeFilters.minPrice : undefined,
    maxPrice: activeFilters.maxPrice < 50000000 ? activeFilters.maxPrice : undefined,
    verified: activeFilters.verified || undefined,
  });

  const applyFilters = () => {
    setActiveFilters({ ...filters });
    // Update URL without triggering reload
    const params = new URLSearchParams();
    if (filters.forRent === "true") params.set("forRent", "true");
    if (filters.city) params.set("city", filters.city);
    window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    const defaultFilters = {
      forRent: "false",
      city: "",
      type: "",
      bhk: "",
      minPrice: 0,
      maxPrice: 50000000,
      verified: false,
    };
    setFilters(defaultFilters);
    setActiveFilters(defaultFilters);
    window.history.replaceState({}, "", window.location.pathname);
  };

  const activeFilterCount = Object.entries(activeFilters).filter(([key, value]) => {
    if (key === 'forRent') return false; // Don't count Buy/Rent as a filter badge
    if (key === 'minPrice' && value === 0) return false;
    if (key === 'maxPrice' && value === 50000000) return false;
    if (key === 'verified' && !value) return false;
    return Boolean(value);
  }).length;

  const FilterContent = () => (
    <div className="flex flex-col gap-6">
      <div className="space-y-3">
        <Label className="text-base font-semibold">Purpose</Label>
        <RadioGroup 
          value={filters.forRent} 
          onValueChange={(val) => setFilters(f => ({ ...f, forRent: val }))}
          className="flex flex-col gap-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="false" id="purpose-buy" />
            <Label htmlFor="purpose-buy">Buy</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="true" id="purpose-rent" />
            <Label htmlFor="purpose-rent">Rent</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">City</Label>
        <Select value={filters.city} onValueChange={(val) => setFilters(f => ({ ...f, city: val === "all" ? "" : val }))}>
          <SelectTrigger>
            <SelectValue placeholder="Any City" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any City</SelectItem>
            {CITIES.map(city => (
              <SelectItem key={city} value={city}>{city}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Budget Range</Label>
        <div className="pt-4 px-2">
          <Slider 
            defaultValue={[filters.maxPrice]} 
            max={100000000} 
            step={500000}
            value={[filters.maxPrice]}
            onValueChange={([val]) => setFilters(f => ({ ...f, maxPrice: val }))}
            className="mb-6"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
            <span>{formatIndianCurrency(filters.minPrice)}</span>
            <span>Up to {formatIndianCurrency(filters.maxPrice)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">BHK</Label>
        <Select value={filters.bhk} onValueChange={(val) => setFilters(f => ({ ...f, bhk: val === "all" ? "" : val }))}>
          <SelectTrigger>
            <SelectValue placeholder="Any BHK" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any BHK</SelectItem>
            {BHK_OPTIONS.map(bhk => (
              <SelectItem key={bhk} value={bhk}>{bhk}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Property Type</Label>
        <Select value={filters.type} onValueChange={(val) => setFilters(f => ({ ...f, type: val === "all" ? "" : val }))}>
          <SelectTrigger>
            <SelectValue placeholder="Any Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Type</SelectItem>
            {PROPERTY_TYPES.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="verified" 
            checked={filters.verified}
            onCheckedChange={(checked) => setFilters(f => ({ ...f, verified: checked as boolean }))}
          />
          <Label htmlFor="verified" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Show only verified properties
          </Label>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t sticky bottom-0 bg-background/95 pb-4 mt-auto">
        <Button variant="outline" className="flex-1" onClick={clearFilters}>Clear</Button>
        <Button className="flex-1" onClick={applyFilters}>Apply Filters</Button>
      </div>
    </div>
  );

  return (
    <div className="container py-8 px-4 md:px-6 min-h-[calc(100vh-4rem)]">
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-72 shrink-0">
          <div className="sticky top-24 border rounded-xl p-5 bg-card shadow-sm h-[calc(100vh-8rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                Filters
              </h2>
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                  {activeFilterCount} active
                </Badge>
              )}
            </div>
            <FilterContent />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Properties {activeFilters.forRent === "true" ? "for Rent" : "for Sale"} 
                {activeFilters.city ? ` in ${activeFilters.city}` : " across India"}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isLoading ? "Loading..." : `${propertiesData?.total || 0} results found`}
              </p>
            </div>

            {/* Mobile Filter Trigger */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="md:hidden w-full sm:w-auto font-medium">
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge className="ml-2 bg-primary text-primary-foreground px-1.5 py-0.5 rounded-sm h-5 border-none">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-full sm:max-w-md p-0">
                <div className="h-full flex flex-col">
                  <div className="p-5 border-b sticky top-0 bg-background z-10 flex items-center justify-between">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      <Filter className="h-5 w-5 text-primary" />
                      Filters
                    </h2>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                    <FilterContent />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Active Filter Badges */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {activeFilters.city && (
                <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1.5 border-border/50">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  {activeFilters.city}
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer hover:text-foreground text-muted-foreground" 
                    onClick={() => {
                      setFilters(f => ({...f, city: ""}));
                      setActiveFilters(f => ({...f, city: ""}));
                    }}
                  />
                </Badge>
              )}
              {activeFilters.bhk && (
                <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1.5 border-border/50">
                  {activeFilters.bhk}
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer hover:text-foreground text-muted-foreground" 
                    onClick={() => {
                      setFilters(f => ({...f, bhk: ""}));
                      setActiveFilters(f => ({...f, bhk: ""}));
                    }}
                  />
                </Badge>
              )}
              {activeFilters.type && (
                <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1.5 border-border/50">
                  {activeFilters.type}
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer hover:text-foreground text-muted-foreground" 
                    onClick={() => {
                      setFilters(f => ({...f, type: ""}));
                      setActiveFilters(f => ({...f, type: ""}));
                    }}
                  />
                </Badge>
              )}
              {activeFilters.verified && (
                <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1.5 border-border/50">
                  Verified Only
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer hover:text-foreground text-muted-foreground" 
                    onClick={() => {
                      setFilters(f => ({...f, verified: false}));
                      setActiveFilters(f => ({...f, verified: false}));
                    }}
                  />
                </Badge>
              )}
              {activeFilters.maxPrice < 50000000 && (
                <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1.5 border-border/50">
                  Up to {formatIndianCurrency(activeFilters.maxPrice)}
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer hover:text-foreground text-muted-foreground" 
                    onClick={() => {
                      setFilters(f => ({...f, maxPrice: 50000000}));
                      setActiveFilters(f => ({...f, maxPrice: 50000000}));
                    }}
                  />
                </Badge>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-6 w-3/4 mt-2" />
                  <Skeleton className="h-4 w-1/2" />
                  <div className="flex gap-2 mt-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : propertiesData?.properties.length === 0 ? (
            <div className="text-center py-24 bg-muted/20 rounded-2xl border border-dashed">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">No properties found</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                We couldn't find any properties matching your current filters. Try adjusting your search criteria.
              </p>
              <Button onClick={clearFilters} variant="outline">Clear All Filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in zoom-in-95 duration-500 fill-mode-both" style={{ animationStagger: "100ms" }}>
              {propertiesData?.properties.map((property, i) => (
                <div key={property.id} className="animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 50}ms` }}>
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
