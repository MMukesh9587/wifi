import { Wifi } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-card border-b shadow-sm">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center h-16">
          <Wifi className="h-6 w-6 text-primary-foreground/80 mr-3" />
          <h1 className="text-xl font-semibold tracking-tight text-primary-foreground">
            WiFi File Share
          </h1>
        </div>
      </div>
    </header>
  );
}
