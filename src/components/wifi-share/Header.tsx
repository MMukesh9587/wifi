import { Wifi } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Header({ pairingCode }: { pairingCode: string }) {
  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Wifi className="h-6 w-6 text-primary mr-3" />
            <h1 className="text-xl font-semibold tracking-tight">
              WiFi File Share
            </h1>
          </div>
          {pairingCode && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">Your Code:</span>
              <Badge variant="outline" className="text-lg font-mono tracking-widest">
                {pairingCode}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
