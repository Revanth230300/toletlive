import { useState, useRef, useCallback, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Building2, CheckCircle2, Home, Upload, MapPin, IndianRupee,
  Phone, User, X, ImageIcon, Loader2, ChevronLeft, Pencil,
} from "lucide-react";
import {
  useGetProperty,
  useUpdateProperty,
  getGetMyListingsQueryKey,
  getGetPropertyQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getImageUrl } from "@/lib/format";

const CITIES = ["Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai", "Delhi NCR", "Kolkata", "Ahmedabad"];
const PROPERTY_TYPES = ["Flat/Apartment", "Villa", "Independent House", "Plot", "Builder Floor", "Studio Apartment", "Penthouse"];
const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "4+ BHK"];
const FURNISHING_OPTIONS = ["Furnished", "Semi-Furnished", "Unfurnished"];
const AMENITIES = ["Swimming Pool", "Gym", "Parking", "Security", "Club House", "Garden", "Power Backup", "Lift", "Intercom", "Children Play Area"];

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().optional(),
  price: z.coerce.number().min(1000, "Price must be at least ₹1,000"),
  bhk: z.string().min(1, "Please select BHK"),
  area: z.coerce.number().min(100, "Area must be at least 100 sq.ft"),
  city: z.string().min(1, "Please select city"),
  locality: z.string().min(3, "Locality must be at least 3 characters"),
  address: z.string().optional(),
  propertyType: z.string().min(1, "Please select property type"),
  amenities: z.array(z.string()).optional(),
  forRent: z.boolean(),
  furnishing: z.string().optional(),
  contactName: z.string().min(2, "Name must be at least 2 characters"),
  contactPhone: z.string().min(10, "Phone must be at least 10 digits"),
});

type FormValues = z.infer<typeof formSchema>;

interface ManagedImage {
  id: string;
  name: string;
  previewUrl: string;
  objectPath: string | null;
  uploading: boolean;
  error: string | null;
  existing: boolean;
}

async function uploadImageToStorage(file: File): Promise<{ objectPath: string }> {
  const urlRes = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type || "image/jpeg" }),
  });
  if (!urlRes.ok) throw new Error("Failed to get upload URL");
  const { uploadURL, objectPath } = await urlRes.json();
  const uploadRes = await fetch(uploadURL, { method: "PUT", body: file, headers: { "Content-Type": file.type || "image/jpeg" } });
  if (!uploadRes.ok) throw new Error("Failed to upload image");
  return { objectPath };
}

function EditSkeleton() {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-64" />
      <Card><CardContent className="p-8 space-y-6">
        {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
      </CardContent></Card>
    </div>
  );
}

export default function EditListing() {
  const [, params] = useRoute("/edit-listing/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const propertyId = params?.id ? parseInt(params.id) : 0;

  const { data: property, isLoading, isError } = useGetProperty(propertyId, {
    query: { enabled: !!propertyId, queryKey: getGetPropertyQueryKey(propertyId) },
  });

  const updateProperty = useUpdateProperty();
  const [step, setStep] = useState(1);
  const totalSteps = 4;
  const [images, setImages] = useState<ManagedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [prefilled, setPrefilled] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "", description: "", price: 0, bhk: "", area: 0,
      city: "", locality: "", address: "", propertyType: "",
      amenities: [], forRent: false, furnishing: "Unfurnished",
      contactName: "", contactPhone: "",
    },
  });

  useEffect(() => {
    if (property && !prefilled) {
      form.reset({
        title: property.title ?? "",
        description: property.description ?? "",
        price: property.price ?? 0,
        bhk: property.bhk ?? "",
        area: property.area ?? 0,
        city: property.city ?? "",
        locality: property.locality ?? "",
        address: property.address ?? "",
        propertyType: property.propertyType ?? "",
        amenities: property.amenities ?? [],
        forRent: property.forRent ?? false,
        furnishing: property.furnishing ?? "Unfurnished",
        contactName: property.contactName ?? "",
        contactPhone: property.contactPhone ?? "",
      });
      if (property.images?.length) {
        setImages(property.images.map((path, i) => ({
          id: `existing-${i}`,
          name: path.split("/").pop() ?? `image-${i}`,
          previewUrl: getImageUrl(path),
          objectPath: path,
          uploading: false,
          error: null,
          existing: true,
        })));
      }
      setPrefilled(true);
    }
  }, [property, prefilled, form]);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast({ variant: "destructive", title: "Invalid file", description: `${f.name} is not an image.` });
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast({ variant: "destructive", title: "File too large", description: `${f.name} exceeds 10MB.` });
        return false;
      }
      return true;
    });

    const newItems: ManagedImage[] = validFiles.slice(0, Math.max(0, 10 - images.length)).map((f) => ({
      id: `${Date.now()}-${f.name}`,
      name: f.name,
      previewUrl: URL.createObjectURL(f),
      objectPath: null,
      uploading: true,
      error: null,
      existing: false,
    }));
    setImages((prev) => [...prev, ...newItems]);

    for (const file of validFiles.slice(0, Math.max(0, 10 - images.length))) {
      uploadImageToStorage(file)
        .then(({ objectPath }) => {
          setImages((prev) => prev.map((img) =>
            img.name === file.name && img.uploading ? { ...img, objectPath, uploading: false } : img
          ));
        })
        .catch((err) => {
          setImages((prev) => prev.map((img) =>
            img.name === file.name && img.uploading ? { ...img, uploading: false, error: err.message } : img
          ));
          toast({ variant: "destructive", title: "Upload failed", description: `${file.name}: ${err.message}` });
        });
    }
  }, [images.length, toast]);

  const removeImage = (id: string) => setImages((prev) => prev.filter((img) => img.id !== id));

  const nextStep = async () => {
    let fields: (keyof FormValues)[] = [];
    if (step === 1) fields = ["forRent", "propertyType", "bhk", "city", "locality"];
    if (step === 2) fields = ["title", "price", "area"];
    if (step === 3) fields = [];
    const ok = await form.trigger(fields);
    if (ok) setStep((s) => Math.min(s + 1, totalSteps));
  };

  const onSubmit = (data: FormValues) => {
    const imagePaths = images
      .filter((img) => img.objectPath && !img.error)
      .map((img) => img.objectPath as string);

    updateProperty.mutate(
      { id: propertyId, data: { ...data, images: imagePaths, pricePerSqft: data.price / data.area } as any },
      {
        onSuccess: (updated) => {
          qc.invalidateQueries({ queryKey: getGetMyListingsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetPropertyQueryKey(propertyId) });
          toast({ title: "Listing updated", description: "Your changes have been saved." });
          setLocation(`/properties/${updated.id}`);
        },
        onError: () => toast({ variant: "destructive", title: "Update failed", description: "Please try again." }),
      }
    );
  };

  if (isLoading) return <EditSkeleton />;
  if (isError || !property) {
    return (
      <div className="container py-24 text-center">
        <p className="text-lg font-medium mb-4">Listing not found or you don't have access.</p>
        <Button onClick={() => setLocation("/my-listings")}>Back to My Listings</Button>
      </div>
    );
  }

  const stepLabels = ["Basic Details", "Property Details", "Photos & Info", "Contact"];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30 py-8 px-4 md:px-6">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/my-listings")} className="shrink-0">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <Pencil className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">Edit Listing</h1>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5 line-clamp-1">{property.title}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-1/2 h-1 bg-border -z-10 -translate-y-1/2 rounded-full" />
            <div
              className="absolute left-0 top-1/2 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / (totalSteps - 1)) * 100}%` }}
            />
            {[1, 2, 3, 4].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => s < step && setStep(s)}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors ${
                  s < step ? "bg-primary border-primary text-primary-foreground cursor-pointer" :
                  s === step ? "bg-background border-primary text-primary" :
                  "bg-background border-border text-muted-foreground cursor-default"
                }`}
              >
                {s < step ? <CheckCircle2 className="h-6 w-6" /> : s}
              </button>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
            {stepLabels.map((label, i) => (
              <span key={label} className={step >= i + 1 ? "text-primary" : ""}>{label}</span>
            ))}
          </div>
        </div>

        <Card className="border-border/50 shadow-md bg-card">
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                {/* Step 1: Basic Details */}
                <div className={step === 1 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Home className="h-5 w-5 text-primary" /> Basic Details
                  </h2>

                  <FormField control={form.control} name="forRent" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Listing type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={(val) => field.onChange(val === "true")}
                          value={field.value ? "true" : "false"}
                          className="flex flex-col sm:flex-row gap-4"
                        >
                          {[["false", "Sell"], ["true", "Rent / Lease"]].map(([val, label]) => (
                            <FormItem key={val} className="flex items-center space-x-3 space-y-0 rounded-lg border p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors flex-1">
                              <FormControl><RadioGroupItem value={val} /></FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full">{label}</FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="propertyType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger className="h-12"><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                          <SelectContent>{PROPERTY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="bhk" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Configuration</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger className="h-12"><SelectValue placeholder="Select BHK" /></SelectTrigger></FormControl>
                          <SelectContent>{BHK_OPTIONS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger className="h-12"><SelectValue placeholder="Select city" /></SelectTrigger></FormControl>
                          <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="locality" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Locality</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input placeholder="e.g. HSR Layout" className="pl-10 h-12" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="address" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Address <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl><Input placeholder="Street, landmark..." className="h-12" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Step 2: Property Details */}
                <div className={step === 2 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" /> Property Details
                  </h2>

                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Title</FormLabel>
                      <FormControl><Input placeholder="e.g. Beautiful 3 BHK Flat in HSR Layout" className="h-12" {...field} /></FormControl>
                      <FormDescription>Make it catchy and descriptive</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price / Expected Rent (₹)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input type="number" placeholder="Enter amount" className="pl-10 h-12" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="area" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Super Built-up Area (sq.ft)</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g. 1500" className="h-12" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="furnishing" render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Furnishing Status</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {FURNISHING_OPTIONS.map((opt) => (
                            <FormItem key={opt} className="flex items-center space-x-3 space-y-0 rounded-lg border p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors">
                              <FormControl><RadioGroupItem value={opt} /></FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full">{opt}</FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl><Textarea placeholder="Describe the property — highlights, surroundings, recent renovations..." className="min-h-[120px] resize-none" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* Step 3: Photos & Amenities */}
                <div className={step === 3 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-primary" /> Photos &amp; Amenities
                  </h2>

                  {/* Image management */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium">
                      Photos <span className="text-muted-foreground font-normal">({images.length}/10)</span>
                    </p>

                    {images.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {images.map((img) => (
                          <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border bg-muted group">
                            <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                            {img.uploading && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <Loader2 className="h-6 w-6 text-white animate-spin" />
                              </div>
                            )}
                            {img.error && (
                              <div className="absolute inset-0 bg-destructive/20 flex items-center justify-center">
                                <span className="text-xs text-destructive font-medium text-center px-1">Upload failed</span>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => removeImage(img.id)}
                              className="absolute top-1 right-1 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            {img.existing && (
                              <div className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                                Existing
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {images.length < 10 && (
                      <div
                        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
                        }`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setIsDragging(false); processFiles(e.dataTransfer.files); }}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                        <p className="font-medium text-sm">Drop photos here or click to upload</p>
                        <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB each</p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => e.target.files && processFiles(e.target.files)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Amenities */}
                  <FormField control={form.control} name="amenities" render={() => (
                    <FormItem>
                      <FormLabel>Amenities</FormLabel>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                        {AMENITIES.map((amenity) => (
                          <FormField key={amenity} control={form.control} name="amenities" render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-lg border p-3 bg-background hover:bg-muted/30 transition-colors cursor-pointer">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(amenity)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value ?? [];
                                    field.onChange(checked ? [...current, amenity] : current.filter((v) => v !== amenity));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-medium cursor-pointer">{amenity}</FormLabel>
                            </FormItem>
                          )} />
                        ))}
                      </div>
                    </FormItem>
                  )} />
                </div>

                {/* Step 4: Contact */}
                <div className={step === 4 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" /> Contact Information
                  </h2>

                  <FormField control={form.control} name="contactName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input placeholder="Name shown to buyers" className="pl-10 h-12" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="contactPhone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input type="tel" placeholder="10-digit mobile number" className="pl-10 h-12" {...field} />
                        </div>
                      </FormControl>
                      <FormDescription>Visible to serious buyers only</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />

                  {/* Summary */}
                  <div className="rounded-xl border bg-muted/30 p-5 space-y-3">
                    <p className="font-semibold text-sm">Review your changes</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {[
                        ["Title", form.watch("title")],
                        ["City", form.watch("city")],
                        ["Type", form.watch("propertyType")],
                        ["BHK", form.watch("bhk")],
                        ["Price", `₹${Number(form.watch("price")).toLocaleString("en-IN")}`],
                        ["Area", `${form.watch("area")} sq.ft`],
                      ].map(([label, value]) => (
                        <div key={label} className="flex gap-2">
                          <span className="text-muted-foreground shrink-0">{label}:</span>
                          <span className="font-medium truncate">{value || "—"}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{images.filter(i => i.objectPath && !i.error).length} photo(s) will be saved</p>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between gap-4 pt-2 border-t">
                  {step > 1 ? (
                    <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
                      Back
                    </Button>
                  ) : (
                    <Button type="button" variant="ghost" onClick={() => setLocation("/my-listings")}>
                      Cancel
                    </Button>
                  )}

                  {step < totalSteps ? (
                    <Button type="button" onClick={nextStep}>
                      Continue
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={updateProperty.isPending || images.some((i) => i.uploading)}
                      className="min-w-[140px]"
                    >
                      {updateProperty.isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
                      ) : (
                        <><CheckCircle2 className="mr-2 h-4 w-4" /> Save Changes</>
                      )}
                    </Button>
                  )}
                </div>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
