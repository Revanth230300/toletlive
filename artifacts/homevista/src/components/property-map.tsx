import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation } from "lucide-react";

/* ── Fix default Leaflet marker icons in Vite ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

/* Custom green marker */
const greenIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

/* Fallback coords for major Indian cities */
const CITY_COORDS: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946],
  Bangalore: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  "Delhi NCR": [28.6139, 77.209],
  Delhi: [28.6139, 77.209],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Pune: [18.5204, 73.8567],
  Kolkata: [22.5726, 88.3639],
  Ahmedabad: [23.0225, 72.5714],
  Noida: [28.5355, 77.391],
  Gurgaon: [28.4595, 77.0266],
  Gurugram: [28.4595, 77.0266],
  Jaipur: [26.9124, 75.7873],
  Surat: [21.1702, 72.8311],
  Lucknow: [26.8467, 80.9462],
  Indore: [22.7196, 75.8577],
  Bhopal: [23.2599, 77.4126],
  Nagpur: [21.1458, 79.0882],
  Coimbatore: [11.0168, 76.9558],
  Kochi: [9.9312, 76.2673],
};

export interface NearbyPlace {
  name: string;
  type: string;
  distance: string;
  icon: string;
}

interface GeocoderResult {
  lat: string;
  lon: string;
  display_name: string;
}

/* Re-center map when coords change */
function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15, { animate: true });
  }, [center, map]);
  return null;
}

interface PropertyMapProps {
  locality: string;
  city: string;
  address?: string | null;
  onCoordsReady?: (lat: number, lng: number) => void;
}

export function PropertyMap({ locality, city, address, onCoordsReady }: PropertyMapProps) {
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(true);

  const fallback: [number, number] =
    CITY_COORDS[city] ?? [20.5937, 78.9629];

  useEffect(() => {
    const query = [address, locality, city, "India"]
      .filter(Boolean)
      .join(", ");

    const controller = new AbortController();

    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=in`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "tolet.live/1.0" },
      }
    )
      .then((r) => r.json())
      .then((data: GeocoderResult[]) => {
        if (data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setCoords([lat, lng]);
          onCoordsReady?.(lat, lng);
        } else {
          setCoords(fallback);
          onCoordsReady?.(fallback[0], fallback[1]);
        }
      })
      .catch(() => {
        setCoords(fallback);
        onCoordsReady?.(fallback[0], fallback[1]);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [locality, city, address]);

  const center = coords ?? fallback;

  if (loading) {
    return (
      <div className="h-64 md:h-80 rounded-2xl bg-muted flex flex-col items-center justify-center gap-2 text-muted-foreground border border-border/60">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span className="text-xs font-medium">Locating property…</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-border/60 leaflet-container-wrap" style={{ height: "320px" }}>
      <MapContainer
        center={center}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={center}
          radius={400}
          pathOptions={{
            color: "#00C27A",
            fillColor: "#00C27A",
            fillOpacity: 0.12,
            weight: 1.5,
          }}
        />
        <Marker position={center} icon={greenIcon}>
          <Popup>
            <div className="text-sm font-semibold">{locality}, {city}</div>
            {address && <div className="text-xs text-gray-500 mt-0.5">{address}</div>}
          </Popup>
        </Marker>
        <RecenterMap center={center} />
      </MapContainer>
    </div>
  );
}

/* ── Nearby Places fetcher ── */
const PLACE_CATEGORIES = [
  { tag: "hospital", label: "Hospital", icon: "🏥" },
  { tag: "school|university|college", label: "School/College", icon: "🎓" },
  { tag: "mall|supermarket|marketplace", label: "Shopping", icon: "🛒" },
  { tag: "police", label: "Police Station", icon: "👮" },
  { tag: "bank|atm", label: "Bank/ATM", icon: "🏦" },
  { tag: "bus_station|subway_entrance", label: "Transit", icon: "🚇" },
  { tag: "restaurant|cafe|fast_food", label: "Food", icon: "🍽️" },
  { tag: "park", label: "Park", icon: "🌳" },
];

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: { name?: string; amenity?: string; shop?: string; [key: string]: string | undefined };
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useNearbyPlaces(lat: number | null, lng: number | null) {
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lat === null || lng === null) return;

    setLoading(true);
    const amenityFilter = PLACE_CATEGORIES.map((c) => c.tag).join("|");
    const query = `
      [out:json][timeout:15];
      (
        node(around:2000,${lat},${lng})[amenity~"${amenityFilter}"];
        node(around:2000,${lat},${lng})[shop~"mall|supermarket|department_store"];
      );
      out body 20;
    `.trim();

    fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
    })
      .then((r) => r.json())
      .then((data: { elements: OverpassElement[] }) => {
        const seen = new Set<string>();
        const results: NearbyPlace[] = [];

        for (const el of data.elements) {
          const name = el.tags?.name;
          if (!name || seen.has(name)) continue;
          seen.add(name);

          const elLat = el.lat ?? el.center?.lat;
          const elLon = el.lon ?? el.center?.lon;
          if (!elLat || !elLon) continue;

          const km = haversineKm(lat, lng, elLat, elLon);
          const distanceStr = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

          const amenity = el.tags?.amenity ?? el.tags?.shop ?? "";
          const category =
            PLACE_CATEGORIES.find((c) =>
              c.tag.split("|").some((t) => amenity.includes(t))
            ) ?? { label: "Place", icon: "📍" };

          results.push({ name, type: category.label, distance: distanceStr, icon: category.icon });

          if (results.length >= 6) break;
        }

        setPlaces(results);
      })
      .catch(() => setPlaces([]))
      .finally(() => setLoading(false));
  }, [lat, lng]);

  return { places, loading };
}

export function NearbyPlaces({ lat, lng }: { lat: number | null; lng: number | null }) {
  const { places, loading } = useNearbyPlaces(lat, lng);

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-11 bg-muted rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (places.length === 0) return null;

  return (
    <div className="divide-y divide-border/50 rounded-2xl border border-border/60 overflow-hidden">
      {places.map((p) => (
        <div key={p.name} className="flex items-center justify-between px-4 py-3 bg-card hover:bg-muted/30 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-xl">{p.icon}</span>
            <div>
              <p className="text-sm font-semibold text-foreground leading-tight">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-primary shrink-0">
            <Navigation className="h-3 w-3" />
            {p.distance}
          </div>
        </div>
      ))}
    </div>
  );
}
