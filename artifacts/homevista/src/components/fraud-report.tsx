import { useState } from "react";
import { useAuth } from "@clerk/react";
import { useLocation } from "wouter";
import { AlertTriangle, Flag, ChevronDown, ChevronUp, Loader2, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useGetPropertyFraudSummary, useCreateFraudReport, getGetPropertyFraudSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const REASONS: { value: string; label: string; desc: string }[] = [
  { value: "fake_photos",         label: "Fake photos",           desc: "Photos don't match the actual property" },
  { value: "property_unavailable",label: "Not available",         desc: "Property is already rented/sold or never existed" },
  { value: "bait_and_switch",     label: "Bait & switch",         desc: "Actual offering is significantly different" },
  { value: "wrong_location",      label: "Wrong location",        desc: "Property is not where listed" },
  { value: "fake_contact",        label: "Fake contact",          desc: "Phone/email unreachable or impersonation" },
  { value: "price_mismatch",      label: "Price mismatch",        desc: "Actual price is much higher than listed" },
  { value: "other",               label: "Other",                 desc: "Other fraudulent behavior" },
];

const REASON_LABELS: Record<string, string> = Object.fromEntries(REASONS.map(r => [r.value, r.label]));

/* ── Community warning banner ── */
export function FraudWarningBanner({ propertyId }: { propertyId: number }) {
  const { data } = useGetPropertyFraudSummary(propertyId, {
    query: { queryKey: getGetPropertyFraudSummaryQueryKey(propertyId), staleTime: 60_000 },
  });

  if (!data || data.total < 2) return null;

  const topReasons = Object.entries(data.breakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([r]) => REASON_LABELS[r] ?? r);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-4 py-3.5">
      <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-red-700 dark:text-red-300">
          Community Alert — {data.total} {data.total === 1 ? "report" : "reports"} flagged
        </p>
        <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
          Tenants have flagged: {topReasons.join(", ")}. Verify in person before paying any advance.
        </p>
      </div>
    </div>
  );
}

/* ── Report button + form ── */
export function FraudReportSection({ propertyId }: { propertyId: number }) {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: summary } = useGetPropertyFraudSummary(propertyId, {
    query: { queryKey: getGetPropertyFraudSummaryQueryKey(propertyId), staleTime: 60_000 },
  });

  const { mutate, isPending } = useCreateFraudReport();

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [alreadyReported, setAlreadyReported] = useState(false);

  function handleOpen() {
    if (!isSignedIn) {
      setLocation(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setOpen(o => !o);
  }

  function submit() {
    if (!selected) return;
    mutate(
      { id: propertyId, data: { reason: selected as any, comment: comment.trim() || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetPropertyFraudSummaryQueryKey(propertyId) });
          setOpen(false);
          setDone(true);
        },
        onError: (err: any) => {
          if (err?.response?.data?.error === "already_reported") setAlreadyReported(true);
          setOpen(false);
        },
      },
    );
  }

  if (done) {
    return (
      <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        Thank you — your report helps protect other tenants.
      </div>
    );
  }

  if (alreadyReported) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 border border-border/60 rounded-xl px-4 py-3">
        <Flag className="h-4 w-4 shrink-0" />
        You have already reported this listing.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Trigger row */}
      <button
        onClick={handleOpen}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors group w-full"
      >
        <Flag className="h-4 w-4 group-hover:text-red-500 transition-colors" />
        <span>Report this listing as suspicious</span>
        {summary && summary.total > 0 && (
          <span className="ml-1 text-xs bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded-full font-semibold">
            {summary.total} {summary.total === 1 ? "report" : "reports"}
          </span>
        )}
        <span className="ml-auto">
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {/* Expandable form */}
      {open && (
        <div className="rounded-2xl border border-red-200 dark:border-red-800/60 bg-red-50/60 dark:bg-red-950/20 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">What's wrong with this listing?</p>
          </div>

          {/* Reason grid */}
          <div className="grid grid-cols-1 gap-2">
            {REASONS.map(r => (
              <button
                key={r.value}
                onClick={() => setSelected(r.value)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all",
                  selected === r.value
                    ? "border-red-400 bg-red-100 dark:bg-red-900/40 dark:border-red-600"
                    : "border-border/60 bg-card hover:border-red-300 hover:bg-red-50 dark:hover:bg-red-950/20",
                )}
              >
                <span className={cn(
                  "mt-0.5 h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center",
                  selected === r.value ? "border-red-500 bg-red-500" : "border-muted-foreground/40",
                )}>
                  {selected === r.value && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{r.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Optional comment */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
              Additional details (optional)
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              maxLength={500}
              rows={2}
              placeholder="Describe what you experienced..."
              className="w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400/50 placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              disabled={!selected || isPending}
              onClick={submit}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Flag className="h-4 w-4 mr-1.5" />}
              Submit Report
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
