import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import {
  Building2,
  MapPin,
  Maximize,
  BedDouble,
  Compass,
  CalendarDays,
  ShieldCheck,
  Phone,
  Calculator,
  ChevronLeft,
  Share2,
  Heart,
  Send,
  CheckCircle2,
  MessageSquare,
  Loader2,
} from "lucide-react";
import {
  useGetProperty,
  getGetPropertyQueryKey,
  useCreateEnquiry,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatIndianCurrency, formatArea, getImageUrl } from "@/lib/format";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

function PhoneReveal({ phone }: { phone: string }) {
  const [revealed, setRevealed] = useState(false);
  const masked = phone.slice(0, -4).replace(/\d/g, "•") + phone.slice(-4);
  return (
    <Button
      variant="outline"
      className="w-full h-12 text-base font-semibold"
      size="lg"
      onClick={() => setRevealed(true)}
    >
      <Phone className="mr-2 h-4 w-4" />
      {revealed ? phone : masked}
    </Button>
  );
}

type EnquiryFormState = "idle" | "submitting" | "success";

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const propertyId = params?.id ? parseInt(params.id) : 0;

  const { data: property, isLoading, isError } = useGetProperty(propertyId, {
    query: {
      enabled: !!propertyId,
      queryKey: getGetPropertyQueryKey(propertyId),
    },
  });

  const createEnquiry = useCreateEnquiry();

  // EMI Calculator
  const [loanAmount, setLoanAmount] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);

  // Enquiry form
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryPhone, setEnquiryPhone] = useState("");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquiryState, setEnquiryState] = useState<EnquiryFormState>("idle");

  const calculateEMI = () => {
    const principal = property?.price ? property.price * 0.8 : 5000000;
    const current = loanAmount || principal;
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    if (r === 0) return current / n;
    return Math.round((current * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryName.trim() || !enquiryPhone.trim() || !enquiryMessage.trim()) {
      toast({ variant: "destructive", title: "All fields are required" });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(enquiryPhone.replace(/\s/g, ""))) {
      toast({ variant: "destructive", title: "Enter a valid 10-digit Indian mobile number" });
      return;
    }
    setEnquiryState("submitting");
    createEnquiry.mutate(
      {
        id: propertyId,
        data: { name: enquiryName.trim(), phone: enquiryPhone.trim(), message: enquiryMessage.trim() },
      },
      {
        onSuccess: () => {
          setEnquiryState("success");
          setEnquiryName("");
          setEnquiryPhone("");
          setEnquiryMessage("");
        },
        onError: () => {
          setEnquiryState("idle");
          toast({ variant: "destructive", title: "Failed to send enquiry", description: "Please try again." });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container py-8 px-4 md:px-6 animate-in fade-in duration-500">
        <Button variant="ghost" className="mb-4" disabled>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="w-full aspect-[16/9] rounded-xl" />
            <Skeleton className="h-10 w-3/4" />
            <div className="flex gap-4">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
            <Skeleton className="h-32 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !property) {
    return (
      <div className="container py-24 px-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Property not found</h2>
        <Button onClick={() => setLocation("/properties")}>Back to Properties</Button>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 md:px-6">
      <Button variant="ghost" className="mb-4" onClick={() => window.history.back()}>
        <ChevronLeft className="mr-2 h-4 w-4" /> Back to Search
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">

          {/* Header */}
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20 font-semibold px-3 py-1">
                {property.forRent ? "For Rent" : "For Sale"}
              </Badge>
              {property.verified && (
                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-700 font-semibold px-3 py-1 border-none flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Verified
                </Badge>
              )}
              <Badge variant="outline" className="px-3 py-1 text-muted-foreground">
                Posted on {new Date(property.postedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </Badge>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4 leading-tight">
              {property.title}
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
              <div className="flex items-center text-muted-foreground gap-2">
                <MapPin className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-base">{property.locality}, {property.city}</span>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" size="icon" className="rounded-full">
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Image Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-4 aspect-[16/9] md:aspect-[21/9] rounded-xl overflow-hidden group">
              <img
                src={getImageUrl(property.images[0], "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80")}
                alt={property.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            {property.images.length > 1 && property.images.slice(1, 4).map((img, i) => (
              <div key={i} className="aspect-[4/3] rounded-lg overflow-hidden hidden md:block group">
                <img src={getImageUrl(img)} alt={`${property.title} - View ${i + 2}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            ))}
          </div>

          {/* Key Overview */}
          <Card className="border-border/50 shadow-sm">
            <CardContent className="p-0">
              <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
                <div className="p-6 flex flex-col gap-1 items-center justify-center text-center">
                  <BedDouble className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm text-muted-foreground font-medium">Configuration</span>
                  <span className="text-lg font-bold">{property.bhk}</span>
                </div>
                <div className="p-6 flex flex-col gap-1 items-center justify-center text-center">
                  <Maximize className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm text-muted-foreground font-medium">Super Area</span>
                  <span className="text-lg font-bold">{formatArea(property.area)}</span>
                </div>
                <div className="p-6 flex flex-col gap-1 items-center justify-center text-center">
                  <Building2 className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm text-muted-foreground font-medium">Property Type</span>
                  <span className="text-lg font-bold">{property.propertyType}</span>
                </div>
                <div className="p-6 flex flex-col gap-1 items-center justify-center text-center">
                  <Compass className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm text-muted-foreground font-medium">Furnishing</span>
                  <span className="text-lg font-bold">{property.furnishing || "Unfurnished"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Property Description</h2>
            <div className="prose dark:prose-invert max-w-none text-muted-foreground">
              <p className="leading-relaxed">
                {property.description || "A beautifully designed property in a prime location. Contact the owner for more details."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {property.floor !== undefined && (
                <div className="flex justify-between py-3 border-b">
                  <span className="text-muted-foreground">Floor</span>
                  <span className="font-medium">{property.floor} of {property.totalFloors || property.floor}</span>
                </div>
              )}
              {property.facing && (
                <div className="flex justify-between py-3 border-b">
                  <span className="text-muted-foreground">Facing</span>
                  <span className="font-medium">{property.facing}</span>
                </div>
              )}
              {property.pricePerSqft && (
                <div className="flex justify-between py-3 border-b">
                  <span className="text-muted-foreground">Price per sq.ft</span>
                  <span className="font-medium">₹{property.pricePerSqft.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between py-3 border-b">
                <span className="text-muted-foreground">Address</span>
                <span className="font-medium truncate max-w-[200px] text-right">{property.address || property.locality}</span>
              </div>
            </div>
          </div>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:border-primary/30 transition-colors">
                    <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <span className="font-medium text-sm">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EMI Calculator */}
          {!property.forRent && (
            <Card className="border-border/50 shadow-sm overflow-hidden">
              <CardHeader className="bg-muted/30 border-b">
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  EMI Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Label className="text-base font-medium">Loan Amount</Label>
                        <span className="font-bold text-lg">{formatIndianCurrency(loanAmount || property.price * 0.8)}</span>
                      </div>
                      <Slider value={[loanAmount || property.price * 0.8]} max={property.price} step={100000} onValueChange={([val]) => setLoanAmount(val)} />
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Label className="text-base font-medium">Interest Rate (%)</Label>
                        <span className="font-bold text-lg">{interestRate}%</span>
                      </div>
                      <Slider value={[interestRate]} max={15} step={0.1} onValueChange={([val]) => setInterestRate(val)} />
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Label className="text-base font-medium">Tenure (Years)</Label>
                        <span className="font-bold text-lg">{tenureYears} Years</span>
                      </div>
                      <Slider value={[tenureYears]} max={30} step={1} onValueChange={([val]) => setTenureYears(val)} />
                    </div>
                  </div>
                  <div className="bg-primary/5 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                    <span className="text-muted-foreground font-medium mb-2">Monthly EMI</span>
                    <span className="text-4xl font-bold text-primary mb-2">{formatIndianCurrency(calculateEMI())}</span>
                    <span className="text-sm text-muted-foreground">Principal + Interest</span>
                    <Button className="w-full mt-6">Apply for Loan</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Location */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Location</h2>
            <div className="w-full h-[400px] rounded-xl overflow-hidden bg-muted relative border border-border/50">
              <div className="absolute inset-0 opacity-40 mix-blend-luminosity bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center" />
              <div className="absolute inset-0 flex items-center justify-center flex-col gap-2">
                <MapPin className="h-10 w-10 text-primary drop-shadow-md" />
                <Badge className="bg-background text-foreground hover:bg-background shadow-md text-sm font-semibold">
                  {property.locality}, {property.city}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5 border-b pb-4">
              <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                {property.forRent ? "Rent Price" : "Sale Price"}
              </span>
              <CardTitle className="text-3xl font-bold text-primary">
                {formatIndianCurrency(property.price)}
                {property.forRent && <span className="text-base font-normal text-muted-foreground"> / month</span>}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">

                {/* Owner avatar */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <span className="text-xl font-bold text-primary">
                      {property.contactName ? property.contactName.charAt(0).toUpperCase() : "O"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-base">{property.contactName || "Owner"}</p>
                    <p className="text-sm text-muted-foreground">Property Owner</p>
                  </div>
                </div>

                {/* Phone reveal */}
                {property.contactPhone && (
                  <PhoneReveal phone={property.contactPhone} />
                )}

                {/* Enquiry form */}
                <div className="pt-2 border-t space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Send Enquiry
                  </h3>

                  {enquiryState === "success" ? (
                    <div className="flex flex-col items-center gap-3 py-6 text-center">
                      <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                      </div>
                      <p className="font-semibold text-base">Enquiry Sent!</p>
                      <p className="text-sm text-muted-foreground">
                        The owner will get in touch with you shortly.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-1"
                        onClick={() => setEnquiryState("idle")}
                      >
                        Send Another
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleEnquirySubmit} className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="enquiry-name" className="text-sm">Your Name</Label>
                        <Input
                          id="enquiry-name"
                          placeholder="e.g. Rahul Sharma"
                          value={enquiryName}
                          onChange={(e) => setEnquiryName(e.target.value)}
                          disabled={enquiryState === "submitting"}
                          autoComplete="name"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="enquiry-phone" className="text-sm">Mobile Number</Label>
                        <Input
                          id="enquiry-phone"
                          placeholder="10-digit mobile number"
                          type="tel"
                          value={enquiryPhone}
                          onChange={(e) => setEnquiryPhone(e.target.value)}
                          disabled={enquiryState === "submitting"}
                          autoComplete="tel"
                          maxLength={10}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="enquiry-message" className="text-sm">Message</Label>
                        <Textarea
                          id="enquiry-message"
                          placeholder="I'm interested in this property. Please share more details..."
                          value={enquiryMessage}
                          onChange={(e) => setEnquiryMessage(e.target.value)}
                          disabled={enquiryState === "submitting"}
                          rows={3}
                          className="resize-none"
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={enquiryState === "submitting"}
                      >
                        {enquiryState === "submitting" ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </form>
                  )}
                </div>

              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
