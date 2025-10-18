import { Wifi } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center h-16">
          <Wifi className="h-6 w-6 text-primary mr-3" />
          <h1 className="text-xl font-semibold tracking-tight">
            WiFi File Share
          </h1>
        </div>
      </div>
    </header>
  );
}
