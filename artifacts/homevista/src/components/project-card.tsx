import { Link } from "wouter";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import { Project } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const imageUrl = project.imageUrl || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  return (
    <Card className="overflow-hidden group hover:shadow-lg transition-all duration-300 border-border/50">
      <Link href={`/properties?project=${project.id}`} className="relative aspect-video block overflow-hidden">
        <img 
          src={imageUrl} 
          alt={project.name} 
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <Badge className="bg-primary/90 text-primary-foreground font-semibold px-2.5 py-1 backdrop-blur-sm">
            {project.priceRange}
          </Badge>
        </div>
        {project.verified && (
          <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="bg-white/90 text-emerald-700 font-semibold px-2 py-1 shadow-sm backdrop-blur-sm border-none flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
            </Badge>
          </div>
        )}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
          <h3 className="text-white font-bold text-lg truncate drop-shadow-md">
            {project.name}
          </h3>
          <p className="text-white/90 text-sm font-medium drop-shadow-sm mt-0.5 truncate">
            By {project.developerName}
          </p>
        </div>
      </Link>
      
      <CardContent className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center text-muted-foreground gap-1.5 truncate max-w-[60%]">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{project.locality}, {project.city}</span>
          </div>
          {project.rating && (
            <div className="flex items-center gap-1 text-amber-500 font-medium bg-amber-500/10 px-2 py-0.5 rounded text-xs shrink-0">
              <Star className="h-3 w-3 fill-amber-500" />
              {project.rating.toFixed(1)}
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between text-sm pt-3 border-t">
          <span className="text-muted-foreground">Possession</span>
          <span className="font-semibold text-foreground">{project.possession}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {project.propertyTypes.map((type) => (
            <Badge key={type} variant="secondary" className="text-xs font-normal">
              {type}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
