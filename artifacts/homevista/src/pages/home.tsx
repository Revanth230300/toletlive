import { useState } from "react";
import { useLocation } from "wouter";
import { Search, MapPin, Building, ChevronRight, TrendingUp } from "lucide-react";
import { 
  useListTrendingProjects, 
  useListCities, 
  useListFeaturedDevelopers,
  useGetPriceTrends,
  useListProperties
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { PropertyCard } from "@/components/property-card";
import { ProjectCard } from "@/components/project-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatIndianCurrency } from "@/lib/format";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchCity, setSearchCity] = useState("");
  const [activeTab, setActiveTab] = useState("buy");

  const { data: trendingProjects, isLoading: isLoadingProjects } = useListTrendingProjects();
  const { data: cities, isLoading: isLoadingCities } = useListCities();
  const { data: developers, isLoading: isLoadingDevelopers } = useListFeaturedDevelopers();
  const { data: propertiesList, isLoading: isLoadingProperties } = useListProperties({ limit: 6, forRent: false });
  const { data: priceTrends, isLoading: isLoadingTrends } = useGetPriceTrends();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (activeTab === "rent") params.set("forRent", "true");
    else params.set("forRent", "false");
    
    if (searchCity) params.set("city", searchCity);
    
    setLocation(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-primary/5 dark:bg-primary/10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="container relative z-10 px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
              Discover Your New Home
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Helping 100 Million+ renters and buyers find their perfect home
            </p>
          </div>

          <Card className="max-w-4xl mx-auto shadow-xl border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <Tabs defaultValue="buy" className="w-full" onValueChange={setActiveTab}>
              <div className="px-6 pt-6 border-b border-border/50">
                <TabsList className="grid w-full max-w-sm grid-cols-2 bg-muted/50">
                  <TabsTrigger value="buy" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">Buy</TabsTrigger>
                  <TabsTrigger value="rent" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">Rent</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="buy" className="p-0 mt-0">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 p-6">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      placeholder="Enter City, Locality or Project..." 
                      className="pl-10 h-12 text-base bg-background"
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="lg" className="h-12 px-8 font-semibold text-base shadow-sm">
                    <Search className="mr-2 h-5 w-5" />
                    Search
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="rent" className="p-0 mt-0">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 p-6">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      placeholder="Enter City, Locality or Project for rent..." 
                      className="pl-10 h-12 text-base bg-background"
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="lg" className="h-12 px-8 font-semibold text-base shadow-sm">
                    <Search className="mr-2 h-5 w-5" />
                    Search
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 md:py-24 container px-4 md:px-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2">Featured Properties</h2>
            <p className="text-muted-foreground">Handpicked properties for you</p>
          </div>
          <Button variant="ghost" onClick={() => setLocation("/properties")} className="font-semibold hidden md:flex">
            View All <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        {isLoadingProperties ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-60 w-full rounded-xl" />
                <Skeleton className="h-6 w-3/4 mt-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {propertiesList?.properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
        <Button variant="outline" onClick={() => setLocation("/properties")} className="w-full mt-8 md:hidden">
          View All Properties
        </Button>
      </section>

      {/* Top Cities */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4 md:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight mb-2">Explore Real Estate in Popular Cities</h2>
            <p className="text-muted-foreground">Find properties in India's top metropolitan cities</p>
          </div>

          {isLoadingCities ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {cities?.map((city) => (
                <div 
                  key={city.id} 
                  className="group relative overflow-hidden rounded-xl aspect-[4/3] cursor-pointer"
                  onClick={() => setLocation(`/properties?city=${city.name}`)}
                >
                  <img 
                    src={city.imageUrl || "https://images.unsplash.com/photo-1596422846543-74c6fc0e2811?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 md:p-6">
                    <h3 className="text-white font-bold text-xl md:text-2xl drop-shadow-md">{city.name}</h3>
                    <p className="text-white/80 text-sm font-medium mt-1">{city.propertiesCount} Properties</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trending Projects */}
      <section className="py-16 md:py-24 container px-4 md:px-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2">Trending Projects</h2>
            <p className="text-muted-foreground">Most sought-after projects in the city</p>
          </div>
        </div>

        {isLoadingProjects ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-60 w-full rounded-xl" />
                <Skeleton className="h-6 w-3/4 mt-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {trendingProjects?.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* Price Trends & Developers */}
      <section className="py-16 md:py-24 bg-primary/5 dark:bg-primary/10">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            
            {/* Price Trends */}
            <div>
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-3xl font-bold tracking-tight">Market Trends</h2>
                </div>
                <p className="text-muted-foreground">Average price per sq.ft in top cities</p>
              </div>
              
              <Card className="p-6 border-border/50 shadow-md">
                {isLoadingTrends ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : priceTrends && priceTrends.length > 0 ? (
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceTrends} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                        <XAxis 
                          dataKey="month" 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `₹${value}`}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="avgPricePerSqft" 
                          name="Avg Price (₹/sq.ft)"
                          stroke="hsl(var(--primary))" 
                          strokeWidth={3}
                          dot={{ r: 4, strokeWidth: 2 }}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No trend data available
                  </div>
                )}
              </Card>
            </div>

            {/* Featured Developers */}
            <div>
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                  <Building className="h-6 w-6 text-primary" />
                  <h2 className="text-3xl font-bold tracking-tight">Top Developers</h2>
                </div>
                <p className="text-muted-foreground">Leading real estate brands</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isLoadingDevelopers ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 w-full rounded-xl" />
                  ))
                ) : (
                  developers?.slice(0, 4).map((dev) => (
                    <Card key={dev.id} className="p-4 hover:shadow-md transition-shadow border-border/50 flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                          {dev.logoUrl ? (
                            <img src={dev.logoUrl} alt={dev.name} className="w-full h-full object-cover" />
                          ) : (
                            <Building className="h-6 w-6 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base truncate">{dev.name}</h3>
                          <p className="text-sm text-muted-foreground">{dev.yearsActive} Years Exp.</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm border-t pt-3 mt-auto">
                        <span className="text-muted-foreground">{dev.projectsCompleted} Projects</span>
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-none font-medium">
                          {dev.cities.length} Cities
                        </Badge>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
