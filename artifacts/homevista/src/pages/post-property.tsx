import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Building2, CheckCircle2, ChevronRight, Home, Upload, MapPin, IndianRupee, Phone, User, X, ImageIcon, Loader2, Save, Trash2 } from "lucide-react";
import { useCreateProperty } from "@workspace/api-client-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const DRAFT_KEY = "tolet-live-post-property-draft";

interface DraftData {
  step: number;
  values: Partial<FormValues>;
  savedImages: Array<{ id: string; name: string; objectPath: string }>;
  savedAt: number;
}

const CITIES = ["Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai", "Delhi NCR", "Kolkata", "Ahmedabad"];
const PROPERTY_TYPES = ["Flat/Apartment", "Villa", "Independent House", "Plot", "Builder Floor", "Studio Apartment", "Penthouse"];
const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "4+ BHK"];
const FURNISHING_OPTIONS = ["Furnished", "Semi-Furnished", "Unfurnished"];
const AMENITIES = ["Swimming Pool", "Gym", "Parking", "Security", "Club House", "Garden", "Power Backup", "Lift", "Intercom", "Children Play Area"];

const formSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().optional(),
  price: z.coerce.number().min(1000, "Price must be at least 1000"),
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
  contactPhone: z.string().min(10, "Phone number must be at least 10 digits"),
});

type FormValues = z.infer<typeof formSchema>;

interface UploadedImage {
  id: string;
  name: string;
  previewUrl: string;
  objectPath: string | null;
  uploading: boolean;
  error: string | null;
}

async function uploadImageToStorage(file: File): Promise<{ objectPath: string }> {
  const urlRes = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type || "image/jpeg" }),
  });
  if (!urlRes.ok) throw new Error("Failed to get upload URL");
  const { uploadURL, objectPath } = await urlRes.json();

  const uploadRes = await fetch(uploadURL, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type || "image/jpeg" },
  });
  if (!uploadRes.ok) throw new Error("Failed to upload image");

  return { objectPath };
}

export default function PostProperty() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createProperty = useCreateProperty();
  
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [draftRestoredAt, setDraftRestoredAt] = useState<number | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast({ variant: "destructive", title: "Invalid file", description: `${f.name} is not an image.` });
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast({ variant: "destructive", title: "File too large", description: `${f.name} exceeds 10MB limit.` });
        return false;
      }
      return true;
    });

    setImages((prev) => {
      const remaining = 10 - prev.length;
      return [...prev, ...validFiles.slice(0, remaining).map((f) => ({
        id: `${Date.now()}-${f.name}`,
        name: f.name,
        previewUrl: URL.createObjectURL(f),
        objectPath: null,
        uploading: true,
        error: null,
      }))];
    });

    for (const file of validFiles.slice(0, Math.max(0, 10 - images.length))) {
      const id = `${Date.now()}-${file.name}`;
      uploadImageToStorage(file)
        .then(({ objectPath }) => {
          setImages((prev) =>
            prev.map((img) => (img.name === file.name && img.uploading ? { ...img, objectPath, uploading: false } : img))
          );
        })
        .catch((err) => {
          setImages((prev) =>
            prev.map((img) => (img.name === file.name && img.uploading ? { ...img, uploading: false, error: err.message } : img))
          );
          toast({ variant: "destructive", title: "Upload failed", description: `${file.name}: ${err.message}` });
        });
    }
  }, [images.length, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const loadedDraft = (() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as DraftData;
    } catch {
      return null;
    }
  })();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: loadedDraft?.values ?? {
      title: "",
      description: "",
      price: 0,
      bhk: "",
      area: 0,
      city: "",
      locality: "",
      address: "",
      propertyType: "",
      amenities: [],
      forRent: false,
      furnishing: "Unfurnished",
      contactName: "",
      contactPhone: "",
    },
  });

  useEffect(() => {
    if (loadedDraft) {
      if (loadedDraft.step) setStep(loadedDraft.step);
      if (loadedDraft.savedImages?.length) {
        setImages(
          loadedDraft.savedImages.map((img) => ({
            ...img,
            previewUrl: `/api/storage${img.objectPath}`,
            uploading: false,
            error: null,
          }))
        );
      }
      setDraftRestoredAt(loadedDraft.savedAt);
    }
  }, []);

  const saveDraft = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const values = form.getValues();
      const savedImages = images
        .filter((img) => img.objectPath && !img.error)
        .map(({ id, name, objectPath }) => ({ id, name, objectPath: objectPath! }));
      const draft: DraftData = { step, values, savedImages, savedAt: Date.now() };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setLastSavedAt(Date.now());
      } catch {}
    }, 600);
  }, [form, images, step]);

  useEffect(() => {
    const sub = form.watch(() => saveDraft());
    return () => sub.unsubscribe();
  }, [form, saveDraft]);

  useEffect(() => {
    saveDraft();
  }, [step, images, saveDraft]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setDraftRestoredAt(null);
    setLastSavedAt(null);
    form.reset({
      title: "",
      description: "",
      price: 0,
      bhk: "",
      area: 0,
      city: "",
      locality: "",
      address: "",
      propertyType: "",
      amenities: [],
      forRent: false,
      furnishing: "Unfurnished",
      contactName: "",
      contactPhone: "",
    });
    setImages([]);
    setStep(1);
    toast({ title: "Draft cleared", description: "All saved progress has been removed." });
  };

  const nextStep = async () => {
    let fieldsToValidate: any[] = [];
    
    if (step === 1) fieldsToValidate = ["forRent", "propertyType", "bhk", "city", "locality"];
    if (step === 2) fieldsToValidate = ["title", "price", "area", "furnishing"];
    if (step === 3) fieldsToValidate = ["amenities", "description"];
    
    const isValid = await form.trigger(fieldsToValidate as any);
    if (isValid) setStep((s) => Math.min(s + 1, totalSteps));
  };

  const prevStep = () => {
    setStep((s) => Math.max(s - 1, 1));
  };

  const onSubmit = (data: FormValues) => {
    const uploadedPaths = images
      .filter((img) => img.objectPath && !img.error)
      .map((img) => img.objectPath as string);

    createProperty.mutate(
      { data: { ...data, images: uploadedPaths } },
      {
        onSuccess: (response) => {
          localStorage.removeItem(DRAFT_KEY);
          toast({
            title: "Property Posted Successfully",
            description: "Your property has been listed.",
          });
          setLocation(`/properties/${response.id}`);
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to post property. Please try again.",
          });
        }
      }
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30 py-8 px-4 md:px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Post Property for Free</h1>
          <p className="text-muted-foreground">Sell or Rent your property in simple steps</p>
        </div>

        {/* Draft banner */}
        {draftRestoredAt && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/10 px-4 py-3 text-sm">
            <div className="flex items-center gap-2 text-primary dark:text-primary">
              <Save className="h-4 w-4 shrink-0" />
              <span>
                Draft restored from{" "}
                <span className="font-medium">
                  {new Date(draftRestoredAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {" "}— your progress was saved.
              </span>
            </div>
            <button
              type="button"
              onClick={clearDraft}
              className="flex items-center gap-1.5 shrink-0 text-blue-600 dark:text-blue-400 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        )}

        {/* Auto-save indicator */}
        {!draftRestoredAt && lastSavedAt && (
          <div className="mb-4 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
            <Save className="h-3.5 w-3.5" />
            Draft auto-saved
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 right-0 top-1/2 h-1 bg-border -z-10 -translate-y-1/2 rounded-full"></div>
            <div 
              className="absolute left-0 top-1/2 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / (totalSteps - 1)) * 100}%` }}
            ></div>
            
            {[1, 2, 3, 4].map((s) => (
              <div 
                key={s} 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors ${
                  s < step 
                    ? "bg-primary border-primary text-primary-foreground" 
                    : s === step 
                      ? "bg-background border-primary text-primary" 
                      : "bg-background border-border text-muted-foreground"
                }`}
              >
                {s < step ? <CheckCircle2 className="h-6 w-6" /> : s}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
            <span className={step >= 1 ? "text-primary" : ""}>Basic Details</span>
            <span className={step >= 2 ? "text-primary" : ""}>Property Details</span>
            <span className={step >= 3 ? "text-primary" : ""}>Photos & Info</span>
            <span className={step >= 4 ? "text-primary" : ""}>Contact</span>
          </div>
        </div>

        <Card className="border-border/50 shadow-md bg-card">
          <CardContent className="p-6 sm:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* Step 1: Basic Details */}
                <div className={step === 1 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
                    <Home className="h-5 w-5 text-primary" /> Basic Details
                  </h2>
                  
                  <FormField
                    control={form.control}
                    name="forRent"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>I want to</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(val) => field.onChange(val === "true")}
                            value={field.value ? "true" : "false"}
                            className="flex flex-col sm:flex-row gap-4"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 rounded-lg border p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors flex-1">
                              <FormControl>
                                <RadioGroupItem value="false" />
                              </FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full">Sell</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0 rounded-lg border p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors flex-1">
                              <FormControl>
                                <RadioGroupItem value="true" />
                              </FormControl>
                              <FormLabel className="font-medium cursor-pointer w-full">Rent / Lease</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="propertyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Property Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PROPERTY_TYPES.map((type) => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="bhk"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Configuration</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select BHK" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {BHK_OPTIONS.map((bhk) => (
                                <SelectItem key={bhk} value={bhk}>{bhk}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select city" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CITIES.map((city) => (
                                <SelectItem key={city} value={city}>{city}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="locality"
                      render={({ field }) => (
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
                      )}
                    />
                  </div>
                </div>

                {/* Step 2: Property Details */}
                <div className={step === 2 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
                    <Building2 className="h-5 w-5 text-primary" /> Property Details
                  </h2>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Beautiful 3 BHK Flat in HSR Layout" className="h-12" {...field} />
                        </FormControl>
                        <FormDescription>Make it catchy and descriptive</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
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
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="area"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Super Built-up Area (sq.ft)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g. 1500" className="h-12" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="furnishing"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Furnishing Status</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                          >
                            {FURNISHING_OPTIONS.map((option) => (
                              <FormItem key={option} className="flex items-center space-x-3 space-y-0 rounded-lg border p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors">
                                <FormControl>
                                  <RadioGroupItem value={option} />
                                </FormControl>
                                <FormLabel className="font-medium cursor-pointer w-full">{option}</FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Step 3: Photos & Info */}
                <div className={step === 3 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
                    <Upload className="h-5 w-5 text-primary" /> Photos & More Info
                  </h2>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && processFiles(e.target.files)}
                  />

                  {/* Drop zone */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer group ${
                      isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/50"
                    } ${images.length >= 10 ? "opacity-50 pointer-events-none" : ""}`}
                  >
                    <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                    <p className="font-semibold text-lg mb-1">
                      {images.length >= 10 ? "Maximum 10 photos reached" : "Click to upload photos"}
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">or drag and drop here</p>
                    <Button variant="outline" type="button" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                      Browse Files
                    </Button>
                    <p className="text-xs text-muted-foreground mt-4">JPG, PNG up to 10MB each (max 10 photos)</p>
                  </div>

                  {/* Image previews */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-2">
                      {images.map((img) => (
                        <div key={img.id} className="relative group rounded-lg overflow-hidden border border-border aspect-square bg-muted">
                          <img
                            src={img.previewUrl}
                            alt={img.name}
                            className="w-full h-full object-cover"
                          />
                          {img.uploading && (
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1">
                              <Loader2 className="h-6 w-6 text-white animate-spin" />
                              <span className="text-white text-xs font-medium">Uploading…</span>
                            </div>
                          )}
                          {img.error && (
                            <div className="absolute inset-0 bg-red-500/60 flex items-center justify-center p-2">
                              <span className="text-white text-xs text-center font-medium">Upload failed</span>
                            </div>
                          )}
                          {!img.uploading && !img.error && (
                            <div className="absolute top-1 left-1">
                              <span className="bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">✓</span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(img.id)}
                            className="absolute top-1 right-1 h-6 w-6 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {images.length > 0 && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <ImageIcon className="h-4 w-4" />
                      {images.filter((i) => !i.uploading && !i.error).length} of {images.length} photo{images.length !== 1 ? "s" : ""} uploaded
                      {images.some((i) => i.uploading) && <span className="text-blue-500"> • uploading…</span>}
                    </p>
                  )}

                  <FormField
                    control={form.control}
                    name="amenities"
                    render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel className="text-base">Amenities</FormLabel>
                          <FormDescription>Select all that apply</FormDescription>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {AMENITIES.map((item) => (
                            <FormField
                              key={item}
                              control={form.control}
                              name="amenities"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={item}
                                    className="flex flex-row items-start space-x-3 space-y-0 rounded-lg border p-4 hover:bg-muted/50 cursor-pointer"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(item)}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([...(field.value || []), item])
                                            : field.onChange(
                                                field.value?.filter(
                                                  (value) => value !== item
                                                )
                                              )
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-medium cursor-pointer w-full text-sm">
                                      {item}
                                    </FormLabel>
                                  </FormItem>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Tell us more about your property..." 
                            className="min-h-[120px] resize-y" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Step 4: Contact Info */}
                <div className={step === 4 ? "block space-y-6" : "hidden"}>
                  <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
                    <User className="h-5 w-5 text-primary" /> Contact Details
                  </h2>

                  <div className="bg-muted/30 p-6 rounded-xl border border-border/50 mb-6">
                    <p className="text-sm text-muted-foreground mb-4">Your contact details will be shared with interested buyers/tenants.</p>
                    
                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="contactName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input placeholder="Enter your full name" className="pl-10 h-12" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="contactPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mobile Number</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <div className="absolute left-10 top-1/2 -translate-y-1/2 text-muted-foreground font-medium border-r pr-2 py-1">
                                  +91
                                </div>
                                <Input type="tel" placeholder="Enter 10 digit mobile number" className="pl-24 h-12" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-6 border-t mt-8">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={step === 1}
                    className="w-24"
                  >
                    Back
                  </Button>
                  
                  {step < totalSteps ? (
                    <Button type="button" onClick={nextStep} className="w-32">
                      Next <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button 
                      type="submit" 
                      className="w-32"
                      disabled={createProperty.isPending}
                    >
                      {createProperty.isPending ? "Posting..." : "Post Property"}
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
