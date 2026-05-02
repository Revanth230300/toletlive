import { useState, useRef, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import {
  ShieldCheck,
  Camera,
  MapPin,
  X,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Navigation,
  ScanLine,
  ImagePlus,
  Trash2,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  useCreateVerification,
  useGetVerification,
  getGetVerificationQueryKey,
  getGetPropertyQueryKey,
  type Verification,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

/* ── Types ── */
interface CapturedPhoto {
  dataUrl: string;
  blob: Blob;
  lat: number;
  long: number;
  accuracy: number;
  distanceMeters: number;
  timestamp: string;
  captureIndex: number;
}

interface UploadedPhoto {
  objectPath: string;
  url: string;
  lat: number;
  long: number;
  accuracy: number;
  distanceMeters: number;
  timestamp: string;
  captureIndex: number;
}

export interface InstaVerifyProps {
  propertyId: number;
  propertyLat?: number | null;
  propertyLong?: number | null;
  propertyLocality: string;
  propertyCity: string;
  onComplete?: (v: Verification) => void;
}

type Step = "landing" | "location" | "gps" | "camera" | "preview" | "uploading" | "result";

/* ── Constants ── */
const MAX_PHOTOS = 5;
const MAX_DISTANCE_M = 100;

const BADGE_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; icon: string }
> = {
  "fully-verified": {
    label: "Fully Geo-Verified",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    icon: "🛡️",
  },
  "geo-verified": {
    label: "Geo-Verified",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    icon: "✅",
  },
  "partially-verified": {
    label: "Partially Verified",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    icon: "🔶",
  },
  attempted: {
    label: "Verification Attempted",
    color: "text-slate-600",
    bg: "bg-slate-50 border-slate-200",
    icon: "🔍",
  },
};

const CITY_FALLBACK: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946],
  Bangalore: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  "Delhi NCR": [28.6139, 77.209],
  Delhi: [28.6139, 77.209],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Pune: [18.5204, 73.8567],
  Kolkata: [22.5726, 88.3639],
};

/* ── Helpers ── */
function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dphi = ((lat2 - lat1) * Math.PI) / 180;
  const dlambda = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dphi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dlambda / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function compressImage(
  dataUrl: string,
  maxWidth = 1200,
  quality = 0.82
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("canvas unavailable"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("blob failed"))),
        "image/jpeg",
        quality
      );
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

async function uploadToStorage(
  blob: Blob,
  name: string
): Promise<{ objectPath: string; url: string }> {
  const res = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, size: blob.size, contentType: "image/jpeg" }),
  });
  if (!res.ok) throw new Error("Failed to get upload URL");
  const { uploadURL, objectPath } = await res.json();
  const put = await fetch(uploadURL, {
    method: "PUT",
    body: blob,
    headers: { "Content-Type": "image/jpeg" },
  });
  if (!put.ok) throw new Error("Upload failed");
  const url = `/api/storage/objects/${objectPath.replace(/^\/objects\//, "")}`;
  return { objectPath, url };
}

/* ── Draggable Map Marker ── */
function DraggableMarker({
  position,
  onChange,
}: {
  position: [number, number];
  onChange: (lat: number, lng: number) => void;
}) {
  const markerRef = useRef<L.Marker>(null);
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return (
    <Marker
      draggable
      position={position}
      ref={markerRef}
      eventHandlers={{
        dragend() {
          const m = markerRef.current;
          if (m) {
            const { lat, lng } = m.getLatLng();
            onChange(lat, lng);
          }
        },
      }}
    />
  );
}

/* ── Score Ring ── */
function ScoreRing({ score }: { score: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 80
      ? "#10b981"
      : score >= 60
        ? "#3b82f6"
        : score >= 40
          ? "#f59e0b"
          : "#94a3b8";
  return (
    <svg width={110} height={110} className="rotate-[-90deg]">
      <circle cx={55} cy={55} r={r} fill="none" stroke="#e5e7eb" strokeWidth={8} />
      <circle
        cx={55}
        cy={55}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1s ease" }}
      />
    </svg>
  );
}

/* ── Step progress indicator ── */
const STEP_ORDER: Step[] = [
  "landing",
  "location",
  "gps",
  "camera",
  "preview",
  "uploading",
  "result",
];
const STEP_LABELS = ["", "Location", "GPS Check", "Camera", "Review", "", "Result"];

function StepDots({ current }: { current: Step }) {
  const idx = STEP_ORDER.indexOf(current);
  const visible = [1, 2, 3, 4, 6]; // indexes to show dots for
  return (
    <div className="flex gap-1.5 items-center justify-center">
      {visible.map((si) => (
        <div
          key={si}
          className={`rounded-full transition-all ${
            si === idx
              ? "w-5 h-2 bg-primary"
              : si < idx
                ? "w-2 h-2 bg-primary/50"
                : "w-2 h-2 bg-muted-foreground/20"
          }`}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main InstaVerify Component
═══════════════════════════════════════════ */
export function InstaVerify({
  propertyId,
  propertyLat,
  propertyLong,
  propertyLocality,
  propertyCity,
  onComplete,
}: InstaVerifyProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("landing");

  /* coords */
  const [targetCoords, setTargetCoords] = useState<[number, number] | null>(null);
  const [coordsLoading, setCoordsLoading] = useState(false);

  /* gps */
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLong, setUserLong] = useState<number | null>(null);
  const [userAccuracy, setUserAccuracy] = useState<number | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  /* camera */
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [captureGps, setCaptureGps] = useState<{
    lat: number;
    long: number;
    accuracy: number;
  } | null>(null);
  const [captureGpsLoading, setCaptureGpsLoading] = useState(false);
  const [captureBlocked, setCaptureBlocked] = useState<{
    dist: number;
  } | null>(null);

  /* upload */
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  /* result */
  const [verificationResult, setVerificationResult] = useState<Verification | null>(null);

  const queryClient = useQueryClient();
  const createVerification = useCreateVerification();
  const { data: existingVerification } = useGetVerification(propertyId, {
    query: { queryKey: getGetVerificationQueryKey(propertyId), retry: false },
  });

  /* ── Init target coords ── */
  useEffect(() => {
    if (!open) return;
    if (propertyLat && propertyLong) {
      setTargetCoords([propertyLat, propertyLong]);
      return;
    }
    setCoordsLoading(true);
    const q = encodeURIComponent(`${propertyLocality}, ${propertyCity}, India`);
    fetch(
      `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.length > 0) {
          setTargetCoords([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
        } else {
          setTargetCoords(CITY_FALLBACK[propertyCity] ?? [20.5937, 78.9629]);
        }
      })
      .catch(() => {
        setTargetCoords(CITY_FALLBACK[propertyCity] ?? [20.5937, 78.9629]);
      })
      .finally(() => setCoordsLoading(false));
  }, [open, propertyLat, propertyLong, propertyLocality, propertyCity]);

  /* ── GPS request ── */
  const requestGps = useCallback(() => {
    setGpsLoading(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by this browser.");
      setGpsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setUserLat(latitude);
        setUserLong(longitude);
        setUserAccuracy(accuracy);
        if (targetCoords) {
          setDistanceMeters(
            haversineMeters(latitude, longitude, targetCoords[0], targetCoords[1])
          );
        }
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? "Location permission denied. Please enable location access in your browser settings and try again."
            : err.code === 2
              ? "Location unavailable. Please ensure GPS is enabled on your device."
              : "Location request timed out. Please ensure GPS is active and try again."
        );
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [targetCoords]);

  /* ── Camera helpers ── */
  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
        setCameraReady(true);
      }
    } catch (err: unknown) {
      const e = err as DOMException;
      setCameraError(
        e.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in your browser settings."
          : e.name === "NotFoundError"
            ? "No camera found on this device."
            : "Failed to start camera. Please try again."
      );
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  /* ── GPS for capture ── */
  const refreshCaptureGps = useCallback(() => {
    if (!navigator.geolocation) return;
    setCaptureGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCaptureGps({
          lat: pos.coords.latitude,
          long: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setCaptureGpsLoading(false);
      },
      () => setCaptureGpsLoading(false),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  /* ── Capture photo ── */
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !targetCoords) return;
    if (!captureGps) {
      refreshCaptureGps();
      return;
    }

    const dist = haversineMeters(
      captureGps.lat,
      captureGps.long,
      targetCoords[0],
      targetCoords[1]
    );

    if (dist > MAX_DISTANCE_M) {
      setCaptureBlocked({ dist: Math.round(dist) });
      return;
    }

    setCaptureBlocked(null);
    setCapturing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCapturing(false);
      return;
    }
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

    try {
      const blob = await compressImage(dataUrl);
      setCapturedPhotos((prev) => [
        ...prev,
        {
          dataUrl,
          blob,
          lat: captureGps.lat,
          long: captureGps.long,
          accuracy: captureGps.accuracy,
          distanceMeters: dist,
          timestamp: new Date().toISOString(),
          captureIndex: prev.length,
        },
      ]);
    } catch {
      /* ignore compression errors, use original */
      const r = await fetch(dataUrl);
      const blob = await r.blob();
      setCapturedPhotos((prev) => [
        ...prev,
        {
          dataUrl,
          blob,
          lat: captureGps.lat,
          long: captureGps.long,
          accuracy: captureGps.accuracy,
          distanceMeters: dist,
          timestamp: new Date().toISOString(),
          captureIndex: prev.length,
        },
      ]);
    }

    setCapturing(false);
    // Refresh GPS after each capture
    refreshCaptureGps();
  }, [captureGps, targetCoords, refreshCaptureGps]);

  /* ── Upload & submit ── */
  const handleUpload = useCallback(async () => {
    if (!targetCoords || capturedPhotos.length === 0) return;
    setStep("uploading");
    setUploadError(null);
    setUploadProgress(5);

    try {
      const uploaded: UploadedPhoto[] = [];
      for (let i = 0; i < capturedPhotos.length; i++) {
        const photo = capturedPhotos[i];
        const fileName = `instaverify_prop${propertyId}_${Date.now()}_${i}.jpg`;
        const { objectPath, url } = await uploadToStorage(photo.blob, fileName);
        uploaded.push({
          objectPath,
          url,
          lat: photo.lat,
          long: photo.long,
          accuracy: photo.accuracy,
          distanceMeters: photo.distanceMeters,
          timestamp: photo.timestamp,
          captureIndex: photo.captureIndex,
        });
        setUploadProgress(Math.round(10 + ((i + 1) / capturedPhotos.length) * 75));
      }

      setUploadProgress(88);
      const result = await createVerification.mutateAsync({
        id: propertyId,
        data: {
          targetLat: targetCoords[0],
          targetLong: targetCoords[1],
          photos: uploaded,
        },
      });

      setUploadProgress(100);
      setVerificationResult(result);
      queryClient.invalidateQueries({
        queryKey: getGetPropertyQueryKey(propertyId),
      });
      onComplete?.(result);
      setStep("result");
    } catch {
      setUploadError(
        "Upload failed. Please check your connection and try again."
      );
      setStep("preview");
    }
  }, [
    capturedPhotos,
    targetCoords,
    propertyId,
    createVerification,
    queryClient,
    onComplete,
  ]);

  /* ── Navigation helpers ── */
  const handleOpen = () => {
    setCapturedPhotos([]);
    setVerificationResult(null);
    setGpsError(null);
    setUploadError(null);
    setCaptureBlocked(null);
    setStep("landing");
    setOpen(true);
  };

  const handleClose = () => {
    stopCamera();
    setOpen(false);
  };

  const goToLocation = () => setStep("location");

  const goToGps = () => {
    setStep("gps");
    requestGps();
  };

  const goToCamera = () => {
    setStep("camera");
    startCamera();
    if (userLat && userLong && userAccuracy !== null) {
      setCaptureGps({ lat: userLat, long: userLong, accuracy: userAccuracy });
    }
    refreshCaptureGps();
  };

  const goToPreview = () => {
    stopCamera();
    setStep("preview");
  };

  /* ── Camera GPS polling ── */
  useEffect(() => {
    if (step !== "camera") return;
    const id = setInterval(refreshCaptureGps, 8000);
    return () => clearInterval(id);
  }, [step, refreshCaptureGps]);

  /* ── Cleanup ── */
  useEffect(() => () => stopCamera(), [stopCamera]);

  /* ─────────────────────────────────────
     RENDER
  ───────────────────────────────────── */

  const badge = existingVerification?.badge ?? verificationResult?.badge;
  const badgeCfg = badge ? BADGE_CONFIG[badge] : null;

  return (
    <>
      {/* ── Trigger card ── */}
      <div className="rounded-2xl border border-border/60 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-primary/5 to-primary/10 border-b border-border/50">
          <div className="h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <ScanLine className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-foreground">InstaVerify™</p>
            <p className="text-xs text-muted-foreground">On-site GPS photo verification</p>
          </div>
          {badgeCfg && (
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeCfg.bg} ${badgeCfg.color}`}
            >
              {badgeCfg.icon} {badgeCfg.label}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          {badgeCfg ? (
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  Property has been verified on-site
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Photos taken from the property location with GPS confirmation
                </p>
              </div>
            </div>
          ) : (
            <ul className="space-y-1.5 mb-4">
              {[
                "📍 GPS-enforced — must be physically at the property",
                "📷 Capture up to 5 geo-tagged photos on-site",
                "🏅 Earn a verified badge after upload",
              ].map((item) => (
                <li key={item} className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <Button
            onClick={handleOpen}
            className="w-full rounded-xl mt-2"
            variant={badgeCfg ? "outline" : "default"}
            size="sm"
          >
            <ScanLine className="h-4 w-4 mr-2" />
            {badgeCfg ? "Re-verify Property" : "Start On-Site Verification"}
          </Button>
        </div>
      </div>

      {/* ── Full-screen modal ── */}
      {open && (
        <div className="fixed inset-0 z-50 bg-background flex flex-col">
          {/* Modal header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border/60 shrink-0">
            {step !== "landing" && step !== "result" && (
              <button
                onClick={() => {
                  if (step === "location") setStep("landing");
                  else if (step === "gps") setStep("location");
                  else if (step === "camera") {
                    stopCamera();
                    setStep("gps");
                  } else if (step === "preview") {
                    setStep("camera");
                    startCamera();
                    if (
                      userLat &&
                      userLong &&
                      userAccuracy !== null
                    ) {
                      setCaptureGps({
                        lat: userLat,
                        long: userLong,
                        accuracy: userAccuracy,
                      });
                    }
                    refreshCaptureGps();
                  }
                }}
                className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            <div className="flex-1 flex items-center gap-2">
              <ScanLine className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold text-sm">InstaVerify™</span>
              <StepDots current={step} />
            </div>
            <button
              onClick={handleClose}
              className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Step content */}
          <div className="flex-1 overflow-y-auto">
            {/* ── Step: Landing ── */}
            {step === "landing" && (
              <div className="flex flex-col items-center justify-center min-h-full px-6 py-10 text-center gap-6">
                <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center">
                  <ShieldCheck className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">InstaVerify™</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                    Verify this property by visiting in person. We'll confirm
                    your GPS location and capture geo-tagged photos to earn a
                    verified badge.
                  </p>
                </div>
                <div className="w-full max-w-sm space-y-3 text-left">
                  {[
                    {
                      icon: MapPin,
                      title: "Confirm Location",
                      desc: "Pin the exact property location on a map",
                    },
                    {
                      icon: Navigation,
                      title: "GPS Check",
                      desc: "Must be within 100m of the property",
                    },
                    {
                      icon: Camera,
                      title: "Capture Photos",
                      desc: "Take up to 5 on-site photos with GPS tags",
                    },
                    {
                      icon: Star,
                      title: "Earn Badge",
                      desc: "Get a Geo-Verified badge on this listing",
                    },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div
                      key={title}
                      className="flex items-start gap-3 p-3 rounded-xl bg-muted/40"
                    >
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={goToLocation}
                  className="w-full max-w-sm rounded-2xl h-12"
                >
                  Begin Verification
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}

            {/* ── Step: Location Picker ── */}
            {step === "location" && (
              <div className="flex flex-col h-full">
                <div className="px-4 pt-4 pb-3 shrink-0">
                  <h3 className="font-semibold text-base">
                    Confirm Property Location
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Drag the pin or tap the map to set the exact property
                    location.
                  </p>
                </div>

                <div className="flex-1 relative min-h-[50vh]">
                  {coordsLoading || !targetCoords ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <MapContainer
                      center={targetCoords}
                      zoom={17}
                      style={{ height: "100%", width: "100%" }}
                      className="z-0"
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <DraggableMarker
                        position={targetCoords}
                        onChange={(lat, lng) =>
                          setTargetCoords([lat, lng])
                        }
                      />
                    </MapContainer>
                  )}
                </div>

                <div className="px-4 py-4 border-t border-border/50 shrink-0 bg-background">
                  {targetCoords && (
                    <p className="text-xs text-muted-foreground mb-3 text-center font-mono">
                      {targetCoords[0].toFixed(6)}, {targetCoords[1].toFixed(6)}
                    </p>
                  )}
                  <Button
                    onClick={goToGps}
                    disabled={!targetCoords}
                    className="w-full rounded-2xl h-11"
                  >
                    Confirm Location
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── Step: GPS Check ── */}
            {step === "gps" && (
              <div className="flex flex-col items-center justify-center min-h-full px-6 py-10 gap-6">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Navigation className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">GPS Location Check</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                    You must be physically within {MAX_DISTANCE_M}m of the
                    property to proceed.
                  </p>
                </div>

                {gpsLoading && (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      Acquiring your location…
                    </p>
                  </div>
                )}

                {gpsError && !gpsLoading && (
                  <div className="w-full max-w-sm rounded-2xl bg-destructive/10 border border-destructive/20 p-4 text-center">
                    <AlertTriangle className="h-6 w-6 text-destructive mx-auto mb-2" />
                    <p className="text-sm text-destructive font-medium mb-3">
                      {gpsError}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={requestGps}
                      className="rounded-xl"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                      Try Again
                    </Button>
                  </div>
                )}

                {!gpsLoading && !gpsError && distanceMeters !== null && (
                  <div className="w-full max-w-sm space-y-4">
                    {/* Distance card */}
                    <div
                      className={`rounded-2xl border p-5 text-center ${
                        distanceMeters <= MAX_DISTANCE_M
                          ? "bg-emerald-50 border-emerald-200"
                          : "bg-red-50 border-red-200"
                      }`}
                    >
                      <p
                        className={`text-4xl font-bold mb-1 ${
                          distanceMeters <= MAX_DISTANCE_M
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {Math.round(distanceMeters)}m
                      </p>
                      <p className="text-xs font-medium">
                        {distanceMeters <= MAX_DISTANCE_M
                          ? "✅ You are at the property"
                          : `🚫 Too far — must be within ${MAX_DISTANCE_M}m`}
                      </p>
                      {distanceMeters > MAX_DISTANCE_M && (
                        <p className="text-xs text-red-600 mt-2">
                          You must be physically at the property to complete
                          verification. Current distance: {Math.round(distanceMeters)}m.
                        </p>
                      )}
                    </div>

                    {/* Accuracy pill */}
                    {userAccuracy !== null && (
                      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                        <Navigation className="h-3 w-3" />
                        GPS accuracy: ±{Math.round(userAccuracy)}m
                        {userAccuracy > 50 && (
                          <span className="text-amber-600">
                            (low — move outdoors for better signal)
                          </span>
                        )}
                      </div>
                    )}

                    {/* Retry */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={requestGps}
                      className="w-full rounded-xl"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                      Refresh Location
                    </Button>

                    {distanceMeters > MAX_DISTANCE_M ? null : (
                      <Button
                        className="w-full rounded-2xl h-11"
                        onClick={goToCamera}
                      >
                        Looks Good — Open Camera
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </div>
                )}

                {!gpsLoading && !gpsError && distanceMeters === null && (
                  <Button onClick={requestGps} className="rounded-2xl px-8">
                    <Navigation className="h-4 w-4 mr-2" />
                    Check My Location
                  </Button>
                )}
              </div>
            )}

            {/* ── Step: Camera ── */}
            {step === "camera" && (
              <div className="flex flex-col h-full">
                {/* Video feed */}
                <div className="relative flex-1 bg-black min-h-[55vw]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Grid overlay */}
                  {cameraReady && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundImage:
                          "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
                        backgroundSize: "33.33% 33.33%",
                      }}
                    />
                  )}

                  {/* GPS badge overlay */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    {captureGps && targetCoords ? (
                      <div
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm ${
                          haversineMeters(
                            captureGps.lat,
                            captureGps.long,
                            targetCoords[0],
                            targetCoords[1]
                          ) <= MAX_DISTANCE_M
                            ? "bg-emerald-500/80 text-white"
                            : "bg-red-500/80 text-white"
                        }`}
                      >
                        {captureGpsLoading ? (
                          <Loader2 className="h-3 w-3 animate-spin inline mr-1" />
                        ) : (
                          <Navigation className="h-3 w-3 inline mr-1" />
                        )}
                        {Math.round(
                          haversineMeters(
                            captureGps.lat,
                            captureGps.long,
                            targetCoords[0],
                            targetCoords[1]
                          )
                        )}
                        m away
                      </div>
                    ) : (
                      <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-black/50 text-white backdrop-blur-sm">
                        {captureGpsLoading ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin inline mr-1" />
                            Acquiring GPS…
                          </>
                        ) : (
                          "GPS unavailable"
                        )}
                      </div>
                    )}
                    <div className="text-xs font-bold px-3 py-1.5 rounded-full bg-black/50 text-white backdrop-blur-sm">
                      {capturedPhotos.length}/{MAX_PHOTOS}
                    </div>
                  </div>

                  {/* Camera not ready */}
                  {!cameraReady && !cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <Loader2 className="h-8 w-8 animate-spin text-white" />
                    </div>
                  )}

                  {/* Camera error */}
                  {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 px-6 text-center gap-3">
                      <AlertTriangle className="h-8 w-8 text-amber-400" />
                      <p className="text-white text-sm">{cameraError}</p>
                      <Button
                        size="sm"
                        onClick={startCamera}
                        className="rounded-xl"
                      >
                        <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                        Retry Camera
                      </Button>
                    </div>
                  )}

                  {/* Distance blocked overlay */}
                  {captureBlocked && (
                    <div className="absolute inset-x-4 bottom-24 bg-red-600/90 backdrop-blur-sm rounded-2xl p-3 text-white text-center text-sm font-medium">
                      🚫 You must be physically at the property to capture.
                      <br />
                      Current distance: {captureBlocked.dist}m (max {MAX_DISTANCE_M}m)
                      <button
                        onClick={() => {
                          setCaptureBlocked(null);
                          refreshCaptureGps();
                        }}
                        className="block mx-auto mt-2 text-xs underline opacity-80"
                      >
                        Refresh GPS
                      </button>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="px-4 py-4 bg-background border-t border-border/50 shrink-0">
                  {/* Thumbnails row */}
                  {capturedPhotos.length > 0 && (
                    <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
                      {capturedPhotos.map((p, i) => (
                        <div key={i} className="relative shrink-0">
                          <img
                            src={p.dataUrl}
                            alt={`Photo ${i + 1}`}
                            className="h-14 w-14 object-cover rounded-lg border border-border/60"
                          />
                          <button
                            onClick={() =>
                              setCapturedPhotos((prev) =>
                                prev.filter((_, j) => j !== i)
                              )
                            }
                            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      {capturedPhotos.length < MAX_PHOTOS && (
                        <div className="h-14 w-14 shrink-0 rounded-lg border-2 border-dashed border-border/60 flex items-center justify-center">
                          <ImagePlus className="h-5 w-5 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3">
                    {/* Capture button */}
                    <button
                      onClick={capturePhoto}
                      disabled={
                        capturing ||
                        capturedPhotos.length >= MAX_PHOTOS ||
                        !cameraReady
                      }
                      className="flex-1 h-14 rounded-2xl bg-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition-transform"
                    >
                      {capturing ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Camera className="h-5 w-5" />
                      )}
                      {capturing ? "Capturing…" : "Capture Photo"}
                    </button>

                    {capturedPhotos.length > 0 && (
                      <Button
                        variant="outline"
                        className="h-14 px-4 rounded-2xl"
                        onClick={goToPreview}
                      >
                        Review ({capturedPhotos.length})
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step: Preview ── */}
            {step === "preview" && (
              <div className="flex flex-col min-h-full">
                <div className="px-4 pt-4 pb-2 shrink-0">
                  <h3 className="font-semibold text-base">Review Photos</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {capturedPhotos.length} photo
                    {capturedPhotos.length !== 1 ? "s" : ""} with GPS tags.
                    Swipe to remove any you don't want.
                  </p>
                </div>

                {uploadError && (
                  <div className="mx-4 mb-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive text-center">
                    {uploadError}
                  </div>
                )}

                {/* Photo grid */}
                <div className="grid grid-cols-2 gap-3 px-4 pb-4 flex-1">
                  {capturedPhotos.map((p, i) => (
                    <div key={i} className="relative rounded-2xl overflow-hidden aspect-video bg-muted">
                      <img
                        src={p.dataUrl}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {/* GPS chip */}
                      <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm px-2 py-1.5">
                        <div className="flex items-center gap-1 text-white">
                          <MapPin className="h-2.5 w-2.5 shrink-0 text-emerald-400" />
                          <span className="text-[10px] font-mono truncate">
                            {p.lat.toFixed(4)}, {p.long.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-white/70 mt-0.5">
                          <span className="text-[9px]">
                            ±{Math.round(p.accuracy)}m accuracy
                          </span>
                          <span className="text-[9px]">
                            {Math.round(p.distanceMeters)}m from pin
                          </span>
                        </div>
                      </div>
                      {/* Remove button */}
                      <button
                        onClick={() =>
                          setCapturedPhotos((prev) =>
                            prev.filter((_, j) => j !== i)
                          )
                        }
                        className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      {/* Photo number */}
                      <div className="absolute top-2 left-2 h-6 w-6 rounded-full bg-black/60 text-white text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </div>
                    </div>
                  ))}

                  {/* Add more button */}
                  {capturedPhotos.length < MAX_PHOTOS && (
                    <button
                      onClick={() => {
                        setStep("camera");
                        startCamera();
                        if (userLat && userLong && userAccuracy !== null) {
                          setCaptureGps({
                            lat: userLat,
                            long: userLong,
                            accuracy: userAccuracy,
                          });
                        }
                        refreshCaptureGps();
                      }}
                      className="rounded-2xl aspect-video border-2 border-dashed border-border/60 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
                    >
                      <ImagePlus className="h-6 w-6" />
                      <span className="text-xs font-medium">Add more</span>
                    </button>
                  )}
                </div>

                {/* Bottom action */}
                <div className="px-4 pb-6 pt-2 border-t border-border/50 shrink-0 bg-background">
                  <Button
                    className="w-full rounded-2xl h-12"
                    onClick={handleUpload}
                    disabled={capturedPhotos.length === 0}
                  >
                    Upload & Verify
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── Step: Uploading ── */}
            {step === "uploading" && (
              <div className="flex flex-col items-center justify-center min-h-full px-6 py-10 gap-6 text-center">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">
                    Uploading & Verifying…
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Please keep the app open while we process your photos.
                  </p>
                </div>
                <div className="w-full max-w-sm space-y-2">
                  <Progress value={uploadProgress} className="h-2 rounded-full" />
                  <p className="text-xs text-muted-foreground">{uploadProgress}%</p>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  {[
                    uploadProgress >= 10 && "✅ Photos compressed",
                    uploadProgress >= 80 && "✅ Photos uploaded",
                    uploadProgress >= 90 && "✅ Submitting verification",
                    uploadProgress >= 100 && "✅ Complete!",
                  ]
                    .filter(Boolean)
                    .map((msg, i) => (
                      <p key={i}>{msg as string}</p>
                    ))}
                </div>
              </div>
            )}

            {/* ── Step: Result ── */}
            {step === "result" && verificationResult && (
              <div className="flex flex-col items-center justify-center min-h-full px-6 py-10 gap-6 text-center">
                {/* Score ring */}
                <div className="relative">
                  <ScoreRing score={verificationResult.score} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold">
                      {verificationResult.score}
                    </span>
                    <span className="text-xs text-muted-foreground">/ 100</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-bold mb-1">
                    {verificationResult.score >= 80
                      ? "Fully Verified! 🎉"
                      : verificationResult.score >= 60
                        ? "Verified! ✅"
                        : verificationResult.score >= 40
                          ? "Partially Verified"
                          : "Verification Recorded"}
                  </h3>
                  {verificationResult.badge && BADGE_CONFIG[verificationResult.badge] && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-full border ${
                        BADGE_CONFIG[verificationResult.badge].bg
                      } ${BADGE_CONFIG[verificationResult.badge].color}`}
                    >
                      {BADGE_CONFIG[verificationResult.badge].icon}{" "}
                      {BADGE_CONFIG[verificationResult.badge].label}
                    </span>
                  )}
                </div>

                {/* Stats */}
                <div className="w-full max-w-sm grid grid-cols-3 gap-3">
                  {[
                    {
                      label: "Photos",
                      value: `${verificationResult.photoCount}`,
                    },
                    {
                      label: "Min Distance",
                      value: verificationResult.minDistanceMeters !== null && verificationResult.minDistanceMeters !== undefined
                        ? `${Math.round(verificationResult.minDistanceMeters)}m`
                        : "—",
                    },
                    {
                      label: "GPS Accuracy",
                      value: verificationResult.avgAccuracyMeters !== null && verificationResult.avgAccuracyMeters !== undefined
                        ? `±${Math.round(verificationResult.avgAccuracyMeters)}m`
                        : "—",
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className="rounded-2xl bg-muted/50 p-3 text-center"
                    >
                      <p className="text-lg font-bold">{value}</p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>

                {verificationResult.score < 80 && (
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Tip: To improve your score, capture more photos from
                    different angles while staying close to the property pin.
                  </p>
                )}

                <Button
                  className="w-full max-w-sm rounded-2xl h-11"
                  onClick={handleClose}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Done
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
