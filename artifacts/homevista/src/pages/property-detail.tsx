import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import {
  MapPin,
  ShieldCheck,
  Phone,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Share2,
  Heart,
  Send,
  CheckCircle2,
  MessageSquare,
  Loader2,
  Car,
  Zap,
  Shield,
  Droplet,
  Dumbbell,
  Building2,
  Wifi,
  Waves,
  Trees,
  Camera,
  Maximize2,
  BedDouble,
  Bath,
  Compass,
  Layers,
  Star,
  ArrowUpDown,
} from "lucide-react";
import {
  useGetProperty,
  getGetPropertyQueryKey,
  useCreateEnquiry,
  type Property,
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
import { PropertyMap, NearbyPlaces, useNearbyPlaces } from "@/components/property-map";
import { InstaVerify } from "@/components/insta-verify";
import { WalkTimeCalculator } from "@/components/walk-time-calculator";
import { PropertyWeatherWidget } from "@/components/property-weather";
import { PropertyForecastWidget } from "@/components/property-forecast";
import { FraudWarningBanner, FraudReportSection } from "@/components/fraud-report";

/* ── amenity icon map ── */
const AMENITY_ICONS: Record<string, React.ReactNode> = {
  Parking: <Car className="h-5 w-5" />,
  Lift: <ArrowUpDown className="h-5 w-5" />,
  "Power Backup": <Zap className="h-5 w-5" />,
  Security: <Shield className="h-5 w-5" />,
  "24x7 Security": <Shield className="h-5 w-5" />,
  "Water Supply": <Droplet className="h-5 w-5" />,
  Gym: <Dumbbell className="h-5 w-5" />,
  "Club House": <Building2 className="h-5 w-5" />,
  WiFi: <Wifi className="h-5 w-5" />,
  "Swimming Pool": <Waves className="h-5 w-5" />,
  Garden: <Trees className="h-5 w-5" />,
  CCTV: <Camera className="h-5 w-5" />,
};
function AmenityIcon({ name }: { name: string }) {
  return (
    <span className="text-primary">
      {AMENITY_ICONS[name] ?? <Star className="h-5 w-5" />}
    </span>
  );
}

/* ── phone reveal ── */
function PhoneReveal({ phone }: { phone: string }) {
  const [revealed, setRevealed] = useState(false);
  const masked = phone.slice(0, -4).replace(/\d/g, "•") + phone.slice(-4);
  return (
    <Button
      variant="outline"
      className="w-full h-12 text-base font-semibold rounded-xl"
      onClick={() => setRevealed(true)}
    >
      <Phone className="mr-2 h-4 w-4" />
      {revealed ? phone : masked}
    </Button>
  );
}

type EnquiryFormState = "idle" | "submitting" | "success";

/* ── image slider ── */
function ImageSlider({ images, title }: { images: string[]; title: string }) {
  const [idx, setIdx] = useState(0);
  const total = images.length || 1;
  const fallback =
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80";

  const prev = () => setIdx((i) => (i - 1 + total) % total);
  const next = () => setIdx((i) => (i + 1) % total);

  return (
    <div className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden bg-muted">
      <img
        src={getImageUrl(images[idx], fallback)}
        alt={title}
        className="w-full h-full object-cover"
      />
      {total > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/60 text-white text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-sm">
            <Camera className="h-3 w-3" />
            {idx + 1}/{total}
          </div>
        </>
      )}
    </div>
  );
}

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const propertyId = params?.id ? parseInt(params.id) : 0;

  const { data: property, isLoading, isError } = useGetProperty(propertyId, {
    query: { enabled: !!propertyId, queryKey: getGetPropertyQueryKey(propertyId) },
  });

  const createEnquiry = useCreateEnquiry();

  const [loanAmount, setLoanAmount] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryPhone, setEnquiryPhone] = useState("");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquiryState, setEnquiryState] = useState<EnquiryFormState>("idle");
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number } | null>(null);
  const { places: nearbyPlaces, loading: nearbyLoading } = useNearbyPlaces(
    mapCoords?.lat ?? null,
    mapCoords?.lng ?? null,
  );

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
      { id: propertyId, data: { name: enquiryName.trim(), phone: enquiryPhone.trim(), message: enquiryMessage.trim() } },
      {
        onSuccess: () => { setEnquiryState("success"); setEnquiryName(""); setEnquiryPhone(""); setEnquiryMessage(""); },
        onError: () => { setEnquiryState("idle"); toast({ variant: "destructive", title: "Failed to send enquiry" }); },
      }
    );
  };

  /* ── loading ── */
  if (isLoading) {
    return (
      <div className="pb-20 md:pb-0">
        <Skeleton className="w-full aspect-[16/9] md:aspect-[21/9]" />
        <div className="container py-6 px-4 md:px-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
          <Skeleton className="h-40 w-full rounded-xl" />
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

  const desc = property.description || "A beautifully designed property in a prime location. Contact the owner for more details about this wonderful home.";
  const shortDesc = desc.slice(0, 160);

  return (
    <div className="pb-24 md:pb-0">
      {/* Back button */}
      <div className="container px-4 md:px-6 pt-4">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Search
        </button>
      </div>

      {/* ── Image slider ── */}
      <ImageSlider images={property.images} title={property.title} />

      {/* ── Main content ── */}
      <div className="container px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">

            {/* Title + actions */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {property.verified && (
                      <span className="flex items-center gap-1 text-xs font-semibold bg-emerald-500 text-white px-2.5 py-1 rounded-full">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </span>
                    )}
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      property.forRent
                        ? "bg-violet-50 text-violet-700 border-violet-200"
                        : "bg-primary/10 text-primary border-primary/20"
                    }`}>
                      {property.forRent ? "For Rent" : "For Sale"}
                    </span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight text-foreground">
                    {property.title}
                  </h1>
                  {/* ── Fraud warning (if reported) ── */}
                  <div className="mt-3">
                    <FraudWarningBanner propertyId={property.id} />
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground mt-2">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span className="text-sm">{property.locality}, {property.city}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button className="h-9 w-9 rounded-full border border-border/60 flex items-center justify-center hover:bg-muted transition-colors">
                    <Share2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button className="h-9 w-9 rounded-full border border-border/60 flex items-center justify-center hover:bg-muted transition-colors">
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="mt-4 flex items-end gap-3 flex-wrap">
                <span className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                  {formatIndianCurrency(property.price)}
                  {property.forRent && <span className="text-base font-normal text-muted-foreground"> /mo</span>}
                </span>
                {property.pricePerSqft && (
                  <span className="text-sm text-muted-foreground mb-1">
                    ₹{property.pricePerSqft.toLocaleString("en-IN")}/sq.ft
                  </span>
                )}
              </div>
            </div>

            {/* ── Stats row ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: <Maximize2 className="h-5 w-5" />, label: "Super Area", value: formatArea(property.area) },
                { icon: <BedDouble className="h-5 w-5" />, label: "Configuration", value: property.bhk },
                { icon: <Layers className="h-5 w-5" />, label: "Property Type", value: property.propertyType },
                { icon: <Compass className="h-5 w-5" />, label: "Furnishing", value: property.furnishing || "Unfurnished" },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border border-border/60 bg-card text-center">
                  <span className="text-primary">{icon}</span>
                  <span className="text-xs text-muted-foreground font-medium">{label}</span>
                  <span className="text-sm font-bold">{value}</span>
                </div>
              ))}
            </div>

            {/* ── Property Highlights ── */}
            <div>
              <h2 className="text-xl font-bold mb-4">Property Highlights</h2>
              <div className="rounded-2xl border border-border/60 overflow-hidden">
                {[
                  ["Property Type", property.propertyType],
                  property.floor != null ? ["Floor", `${property.floor}${property.totalFloors ? ` of ${property.totalFloors}` : ""}`] : null,
                  property.furnishing ? ["Furnishing", property.furnishing] : null,
                  property.facing ? ["Facing", property.facing] : null,
                  ["Ownership", "Freehold"],
                  property.pricePerSqft ? ["Price per sq.ft", `₹${property.pricePerSqft.toLocaleString("en-IN")}`] : null,
                  property.address ? ["Address", property.address] : null,
                ].filter(Boolean).map((row, i, arr) => (
                  <div key={i} className={`flex justify-between items-center px-5 py-3.5 text-sm ${i !== arr.length - 1 ? "border-b border-border/50" : ""} ${i % 2 === 0 ? "bg-muted/20" : "bg-card"}`}>
                    <span className="text-muted-foreground font-medium">{row![0]}</span>
                    <span className="font-semibold text-foreground">{row![1]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── About Property ── */}
            <div>
              <h2 className="text-xl font-bold mb-3">About Property</h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                {showFullDesc ? desc : shortDesc}
                {desc.length > 160 && (
                  <>
                    {!showFullDesc && "..."}
                    <button
                      onClick={() => setShowFullDesc((v) => !v)}
                      className="ml-1 text-primary font-semibold hover:underline text-sm"
                    >
                      {showFullDesc ? "Show less" : "Read more"}
                    </button>
                  </>
                )}
              </p>
            </div>

            {/* ── Amenities ── */}
            {property.amenities && property.amenities.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Amenities</h2>
                  <span className="text-sm text-muted-foreground">{property.amenities.length} available</span>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex flex-col items-center gap-2 p-3 rounded-2xl border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors text-center"
                    >
                      <AmenityIcon name={amenity} />
                      <span className="text-xs font-medium text-foreground/80 leading-tight">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── InstaVerify ── */}
            <div>
              <h2 className="text-xl font-bold mb-4">On-Site Verification</h2>
              <InstaVerify
                propertyId={property.id}
                propertyLat={property.latitude}
                propertyLong={property.longitude}
                propertyLocality={property.locality}
                propertyCity={property.city}
              />
            </div>

            {/* ── Location ── */}
            <div>
              <h2 className="text-xl font-bold mb-2">Location</h2>
              <p className="text-sm text-muted-foreground mb-4">
                <MapPin className="inline h-3.5 w-3.5 text-primary mr-1" />
                {property.locality}, {property.city}
                {property.address && ` — ${property.address}`}
              </p>
              <PropertyMap
                locality={property.locality}
                city={property.city}
                address={property.address}
                onCoordsReady={(lat, lng) => setMapCoords({ lat, lng })}
              />
            </div>

            {/* ── Live Weather + 7-day Forecast ── */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-4">Live Weather Near Property</h2>
                <PropertyWeatherWidget propertyId={property.id} />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  7-Day Forecast
                  <span className="text-sm font-normal text-muted-foreground">— best days to visit</span>
                </h2>
                <PropertyForecastWidget propertyId={property.id} />
              </div>
            </div>

            {/* ── Nearby Places ── */}
            {mapCoords && (
              <div>
                <h2 className="text-xl font-bold mb-4">Nearby Places</h2>
                <NearbyPlaces places={nearbyPlaces} loading={nearbyLoading} />
              </div>
            )}

            {/* ── Peak-Hour Walk Estimator ── */}
            {mapCoords && (
              <div>
                <h2 className="text-xl font-bold mb-4">Peak-Hour Walk Estimator</h2>
                <WalkTimeCalculator propertyId={property.id} city={property.city} places={nearbyPlaces} />
              </div>
            )}

            {/* ── EMI Calculator ── */}
            {!property.forRent && (
              <Card className="border-border/50 rounded-2xl overflow-hidden">
                <CardHeader className="bg-muted/30 border-b py-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calculator className="h-5 w-5 text-primary" />
                    EMI Calculator
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-5">
                      {[
                        { label: "Loan Amount", value: formatIndianCurrency(loanAmount || property.price * 0.8), max: property.price, step: 100000, val: loanAmount || property.price * 0.8, set: setLoanAmount },
                        { label: "Interest Rate (%)", value: `${interestRate}%`, max: 15, step: 0.1, val: interestRate, set: setInterestRate },
                        { label: "Tenure (Years)", value: `${tenureYears} Yrs`, max: 30, step: 1, val: tenureYears, set: setTenureYears },
                      ].map(({ label, value, max, step, val, set }) => (
                        <div key={label} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-foreground">{label}</span>
                            <span className="font-bold text-primary">{value}</span>
                          </div>
                          <Slider value={[val]} max={max} step={step} onValueChange={([v]) => set(v)} />
                        </div>
                      ))}
                    </div>
                    <div className="bg-primary/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-1">
                      <span className="text-xs text-muted-foreground font-medium">Monthly EMI</span>
                      <span className="text-3xl font-bold text-primary">{formatIndianCurrency(calculateEMI())}</span>
                      <span className="text-xs text-muted-foreground">Principal + Interest</span>
                      <Button className="w-full mt-4 rounded-xl" size="sm">Apply for Loan</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ── Contact Owner (mobile – in main flow) ── */}
            <div className="lg:hidden">
              <ContactOwnerCard
                property={property}
                enquiryName={enquiryName}
                enquiryPhone={enquiryPhone}
                enquiryMessage={enquiryMessage}
                enquiryState={enquiryState}
                setEnquiryName={setEnquiryName}
                setEnquiryPhone={setEnquiryPhone}
                setEnquiryMessage={setEnquiryMessage}
                setEnquiryState={setEnquiryState}
                onSubmit={handleEnquirySubmit}
              />
            </div>
          </div>

          {/* ── Desktop sidebar ── */}
          <div className="hidden lg:block space-y-5">
            <ContactOwnerCard
              sticky
              property={property}
              enquiryName={enquiryName}
              enquiryPhone={enquiryPhone}
              enquiryMessage={enquiryMessage}
              enquiryState={enquiryState}
              setEnquiryName={setEnquiryName}
              setEnquiryPhone={setEnquiryPhone}
              setEnquiryMessage={setEnquiryMessage}
              setEnquiryState={setEnquiryState}
              onSubmit={handleEnquirySubmit}
            />
          </div>
        </div>
      </div>

      {/* ── Mobile sticky bottom bar ── */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border/60 px-4 py-3 flex gap-3">
        {property.contactPhone && (
          <a
            href={`tel:${property.contactPhone}`}
            className="flex-1 h-11 rounded-xl border border-border/60 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-muted transition-colors"
          >
            <Phone className="h-4 w-4" /> Call
          </a>
        )}
        <button
          onClick={() => document.getElementById("enquiry-form-mobile")?.scrollIntoView({ behavior: "smooth" })}
          className="flex-1 h-11 rounded-xl border border-border/60 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-muted transition-colors"
        >
          <MessageSquare className="h-4 w-4" /> Chat
        </button>
        <button
          onClick={() => document.getElementById("enquiry-form-mobile")?.scrollIntoView({ behavior: "smooth" })}
          className="flex-1 h-11 rounded-xl bg-primary text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-sm"
        >
          Visit Site
        </button>
      </div>
    </div>
  );
}

/* ── Reusable contact + enquiry card ── */
interface ContactOwnerCardProps {
  property: Property;
  sticky?: boolean;
  enquiryName: string;
  enquiryPhone: string;
  enquiryMessage: string;
  enquiryState: EnquiryFormState;
  setEnquiryName: (v: string) => void;
  setEnquiryPhone: (v: string) => void;
  setEnquiryMessage: (v: string) => void;
  setEnquiryState: (v: EnquiryFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
}

function ContactOwnerCard({
  property, sticky,
  enquiryName, enquiryPhone, enquiryMessage, enquiryState,
  setEnquiryName, setEnquiryPhone, setEnquiryMessage, setEnquiryState,
  onSubmit,
}: ContactOwnerCardProps) {
  return (
    <Card id="enquiry-form-mobile" className={`rounded-2xl border-border/50 shadow-md overflow-hidden ${sticky ? "sticky top-24" : ""}`}>
      {/* Price header */}
      <div className="bg-primary/5 border-b px-5 py-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">
          {property.forRent ? "Rent Price" : "Sale Price"}
        </p>
        <p className="text-2xl font-bold text-primary">
          {formatIndianCurrency(property.price)}
          {property.forRent && <span className="text-sm font-normal text-muted-foreground"> /mo</span>}
        </p>
      </div>

      <CardContent className="p-5 space-y-5">
        {/* Owner */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
          <div className="h-11 w-11 rounded-full bg-primary/20 flex items-center justify-center shrink-0 text-lg font-bold text-primary">
            {property.contactName ? property.contactName.charAt(0).toUpperCase() : "O"}
          </div>
          <div>
            <p className="font-semibold text-sm">{property.contactName || "Owner"}</p>
            <p className="text-xs text-muted-foreground">Property Owner</p>
          </div>
        </div>

        {/* Phone */}
        {property.contactPhone && <PhoneReveal phone={property.contactPhone} />}

        {/* ── Fraud report ── */}
        <div className="pt-1 border-t">
          <FraudReportSection propertyId={property.id} />
        </div>

        {/* Enquiry */}
        <div className="space-y-3 pt-1 border-t">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            Send Enquiry
          </h3>

          {enquiryState === "success" ? (
            <div className="flex flex-col items-center gap-2 py-5 text-center">
              <div className="h-11 w-11 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
              <p className="font-semibold text-sm">Enquiry Sent!</p>
              <p className="text-xs text-muted-foreground">The owner will contact you shortly.</p>
              <Button variant="outline" size="sm" className="mt-1 rounded-xl" onClick={() => setEnquiryState("idle")}>
                Send Another
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-2.5">
              <div className="space-y-1">
                <Label htmlFor="eq-name" className="text-xs">Your Name</Label>
                <Input id="eq-name" placeholder="e.g. Rahul Sharma" value={enquiryName} onChange={(e) => setEnquiryName(e.target.value)} disabled={enquiryState === "submitting"} autoComplete="name" className="rounded-xl h-10" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="eq-phone" className="text-xs">Mobile Number</Label>
                <Input id="eq-phone" placeholder="10-digit mobile" type="tel" value={enquiryPhone} onChange={(e) => setEnquiryPhone(e.target.value)} disabled={enquiryState === "submitting"} autoComplete="tel" maxLength={10} className="rounded-xl h-10" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="eq-msg" className="text-xs">Message</Label>
                <Textarea id="eq-msg" placeholder="I'm interested in this property..." value={enquiryMessage} onChange={(e) => setEnquiryMessage(e.target.value)} disabled={enquiryState === "submitting"} rows={3} className="resize-none rounded-xl" />
              </div>
              <Button type="submit" className="w-full rounded-xl" disabled={enquiryState === "submitting"}>
                {enquiryState === "submitting" ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>
                ) : (
                  <><Send className="mr-2 h-4 w-4" />Send Message</>
                )}
              </Button>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
