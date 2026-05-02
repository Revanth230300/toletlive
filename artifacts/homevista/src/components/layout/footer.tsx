import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import { LogoIcon } from "@/components/layout/logo-icon";

export function Footer() {
  return (
    <footer style={{ backgroundColor: "#1E3932" }} className="text-white">
      <div className="container px-6 md:px-8 pt-12 md:pt-16 pb-28 md:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: "#00754A" }}>
                <LogoIcon className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                tolet.live
              </span>
            </Link>
            <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.70)" }}>
              India's most trusted real estate portal. Find your dream home, rent a flat, or post your property for free.
            </p>
            <div className="flex items-center gap-4 mt-2">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="transition-opacity hover:opacity-100" style={{ color: "rgba(255,255,255,0.60)" }}>
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-4 text-white tracking-wide uppercase" style={{ letterSpacing: "0.08em", fontSize: "13px" }}>Properties</h3>
            <ul className="flex flex-col gap-3 text-sm" style={{ color: "rgba(255,255,255,0.70)" }}>
              <li><Link href="/properties?forRent=false&city=Bengaluru" className="hover:text-white transition-colors">Flats for Sale in Bengaluru</Link></li>
              <li><Link href="/properties?forRent=false&city=Mumbai" className="hover:text-white transition-colors">Flats for Sale in Mumbai</Link></li>
              <li><Link href="/properties?forRent=true&city=Pune" className="hover:text-white transition-colors">Flats for Rent in Pune</Link></li>
              <li><Link href="/properties?forRent=true&city=Hyderabad" className="hover:text-white transition-colors">Flats for Rent in Hyderabad</Link></li>
              <li><Link href="/projects" className="hover:text-white transition-colors">New Projects</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-4 text-white tracking-wide uppercase" style={{ letterSpacing: "0.08em", fontSize: "13px" }}>Company</h3>
            <ul className="flex flex-col gap-3 text-sm" style={{ color: "rgba(255,255,255,0.70)" }}>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/refer" className="hover:text-white transition-colors">Field Partner — Earn ₹9/upload</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Testimonials</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-4 text-white tracking-wide uppercase" style={{ letterSpacing: "0.08em", fontSize: "13px" }}>Contact Us</h3>
            <ul className="flex flex-col gap-4 text-sm" style={{ color: "rgba(255,255,255,0.70)" }}>
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "#cba258" }} />
                <span>Level 4, tolet.live Tower, Outer Ring Road, Bengaluru, Karnataka 560103</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0" style={{ color: "#cba258" }} />
                <span>1800-123-4567 (Toll Free)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0" style={{ color: "#cba258" }} />
                <span>support@tolet.live</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.50)" }}>
            © {new Date().getFullYear()} tolet.live Real Estate. All rights reserved.
          </p>
          <div className="flex gap-4 text-sm" style={{ color: "rgba(255,255,255,0.50)" }}>
            <span>Made with precision in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
