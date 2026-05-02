import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Building2, CheckCircle2, ChevronRight, MapPin, Phone, User,
  IndianRupee, Home, Calendar, Layers, Loader2,
} from "lucide-react";
import { useCreateProject } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

const CITIES = [
  "Bengaluru", "Mumbai", "Pune", "Hyderabad", "Chennai",
  "Delhi NCR", "Kolkata", "Ahmedabad", "Noida", "Gurugram",
  "Jaipur", "Surat", "Lucknow", "Indore", "Bhopal",
  "Visakhapatnam", "Coimbatore", "Kochi", "Nagpur", "Patna",
];

const PROPERTY_TYPES = [
  "Apartment", "Villa", "Penthouse", "Row House",
  "Studio Apartment", "Plot", "Shop/Office", "Duplex",
];

const POSSESSION_OPTIONS = [
  "Ready to Move", "Under Construction",
  "Dec 2025", "Mar 2026", "Jun 2026", "Dec 2026",
  "Mar 2027", "Jun 2027", "Dec 2027", "Dec 2028", "Dec 2029",
];

const formSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters"),
  developerName: z.string().min(2, "Developer name must be at least 2 characters"),
  description: z.string().optional(),
  city: z.string().min(1, "Please select a city"),
  locality: z.string().min(2, "Locality must be at least 2 characters"),
  priceRange: z.string().min(1, "Please enter a price range"),
  propertyTypes: z.array(z.string()).min(1, "Select at least one property type"),
  possession: z.string().min(1, "Please select possession date"),
  launchYear: z.coerce.number().int().min(2000).max(2035).optional(),
  unitsTotal: z.coerce.number().int().positive().optional(),
  contactName: z.string().min(2, "Contact name must be at least 2 characters"),
  contactPhone: z.string().min(10, "Phone must be at least 10 digits"),
  imageUrl: z.string().url("Please enter a valid image URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

const STEPS = [
  { title: "Project Details", description: "Basic info about your project" },
  { title: "Location & Pricing", description: "Where it is and what it costs" },
  { title: "Contact", description: "How buyers can reach you" },
];

export default function PostProject() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { mutateAsync: createProject, isPending } = useCreateProject();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      developerName: "",
      description: "",
      city: "",
      locality: "",
      priceRange: "",
      propertyTypes: [],
      possession: "",
      contactName: "",
      contactPhone: "",
      imageUrl: "",
    },
  });

  const STEP_FIELDS: (keyof FormValues)[][] = [
    ["name", "developerName", "description", "propertyTypes", "possession", "launchYear", "unitsTotal"],
    ["city", "locality", "priceRange", "imageUrl"],
    ["contactName", "contactPhone"],
  ];

  async function nextStep() {
    const valid = await form.trigger(STEP_FIELDS[step] as (keyof FormValues)[]);
    if (valid) setStep((s) => s + 1);
  }

  async function onSubmit(values: FormValues) {
    try {
      await createProject({
        data: {
          name: values.name,
          developerName: values.developerName,
          description: values.description,
          city: values.city,
          locality: values.locality,
          priceRange: values.priceRange,
          propertyTypes: values.propertyTypes,
          possession: values.possession,
          launchYear: values.launchYear,
          unitsTotal: values.unitsTotal,
          contactName: values.contactName,
          contactPhone: values.contactPhone,
          imageUrl: values.imageUrl || undefined,
        },
      });
      setSubmitted(true);
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
    }
  }

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center gap-6">
        <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Project Listed!</h2>
          <p className="text-muted-foreground max-w-md">
            Your project has been submitted and is now visible to home buyers across India.
            Our team will verify and badge it shortly.
          </p>
        </div>
        <div className="flex gap-3 flex-wrap justify-center">
          <Button
            className="rounded-full font-semibold"
            style={{ backgroundColor: "#00754A", color: "#fff" }}
            onClick={() => setLocation("/projects")}
          >
            View All Projects
          </Button>
          <Button variant="outline" className="rounded-full" onClick={() => { setSubmitted(false); setStep(0); form.reset(); }}>
            List Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div
        className="py-10 md:py-14"
        style={{ background: "linear-gradient(135deg, #1E3932 0%, #00754A 100%)" }}
      >
        <div className="container px-4 md:px-6 max-w-2xl mx-auto text-center">
          <Building2 className="h-8 w-8 text-white/60 mx-auto mb-3" />
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1" style={{ letterSpacing: "-0.02em" }}>
            List Your Project
          </h1>
          <p className="text-white/70 text-sm">
            Reach verified home buyers directly. Free to list.
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="container px-4 md:px-6 max-w-2xl mx-auto -mt-5">
        <div className="bg-white dark:bg-card rounded-2xl shadow-md border border-border/50 p-4 mb-6 flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div
                className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all"
                style={{
                  backgroundColor: i <= step ? "#00754A" : undefined,
                  color: i <= step ? "#fff" : undefined,
                  border: i > step ? "2px solid #e5e7eb" : undefined,
                }}
              >
                {i < step ? "✓" : i + 1}
              </div>
              <div className="hidden sm:block min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: i === step ? "#006241" : undefined }}>{s.title}</p>
                <p className="text-[10px] text-muted-foreground truncate">{s.description}</p>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border mx-1" />}
            </div>
          ))}
        </div>

        {/* Form card */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-md border border-border/50 p-6 md:p-8 mb-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

              {/* ── Step 0: Project Details ── */}
              {step === 0 && (
                <>
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Prestige Skyline Tower" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="developerName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Developer / Builder Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Prestige Group" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel>About the Project</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the project — location highlights, amenities, unique features..."
                          className="resize-none"
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="propertyTypes" render={() => (
                    <FormItem>
                      <FormLabel>Property Types Offered *</FormLabel>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        {PROPERTY_TYPES.map((type) => (
                          <FormField key={type} control={form.control} name="propertyTypes" render={({ field }) => (
                            <div className="flex items-center gap-2 p-2.5 rounded-xl border border-border/60 hover:bg-muted/40 cursor-pointer"
                              onClick={() => {
                                const val = field.value ?? [];
                                field.onChange(val.includes(type) ? val.filter((v: string) => v !== type) : [...val, type]);
                              }}>
                              <Checkbox
                                checked={(field.value ?? []).includes(type)}
                                onCheckedChange={(checked) => {
                                  const val = field.value ?? [];
                                  field.onChange(checked ? [...val, type] : val.filter((v: string) => v !== type));
                                }}
                              />
                              <span className="text-sm">{type}</span>
                            </div>
                          )} />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="possession" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Possession *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger></FormControl>
                          <SelectContent>
                            {POSSESSION_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="launchYear" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Launch Year</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g. 2024" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="unitsTotal" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Units</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 200" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}

              {/* ── Step 1: Location & Pricing ── */}
              {step === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel>City *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="locality" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Locality *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Whitefield" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <FormField control={form.control} name="priceRange" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price Range *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. ₹45L – ₹1.2Cr" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="imageUrl" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}

              {/* ── Step 2: Contact ── */}
              {step === 2 && (
                <>
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 p-4 mb-2">
                    <p className="text-sm text-emerald-800 dark:text-emerald-200 font-medium">
                      Almost done! Add your contact details so buyers can reach you directly.
                    </p>
                  </div>

                  <FormField control={form.control} name="contactName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Person Name *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9" placeholder="Your name" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="contactPhone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Phone *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9" placeholder="10-digit mobile number" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between pt-4 border-t border-border/50">
                {step > 0 ? (
                  <Button type="button" variant="outline" className="rounded-full" onClick={() => setStep((s) => s - 1)}>
                    Back
                  </Button>
                ) : <div />}

                {step < STEPS.length - 1 ? (
                  <Button
                    type="button"
                    className="rounded-full font-semibold"
                    style={{ backgroundColor: "#00754A", color: "#fff" }}
                    onClick={nextStep}
                  >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="rounded-full font-semibold px-8"
                    style={{ backgroundColor: "#00754A", color: "#fff" }}
                    disabled={isPending}
                  >
                    {isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Listing...</> : "List Project"}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
