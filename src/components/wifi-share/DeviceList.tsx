import type { Device } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Laptop, Smartphone, User, Send } from "lucide-react";

type DeviceListProps = {
  devices: Device[];
  selfDeviceId: string | null;
  onSendFile: (device: Device) => void;
};

const DeviceIcon = ({ type }: { type: Device["type"] }) => {
  if (type === 'laptop') return <Laptop className="h-6 w-6 text-muted-foreground" />;
  return <Smartphone className="h-6 w-6 text-muted-foreground" />;
};

export default function DeviceList({ devices, selfDeviceId, onSendFile }: DeviceListProps) {
  const selfDevice = devices.find(d => d.id === selfDeviceId);
  const otherDevices = devices.filter(d => d.id !== selfDeviceId && d.status === 'online');

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight mb-4">Nearby Devices</h2>
      {otherDevices.length > 0 || selfDevice ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {selfDevice && (
             <Card key={selfDevice.id} className="bg-primary/10 border-primary/20">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <DeviceIcon type={selfDevice.type} />
                  <div>
                    <p className="font-medium">{selfDevice.name}</p>
                    <p className="text-sm text-muted-foreground">This is you</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {otherDevices.map(device => (
            <Card key={device.id}>
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <DeviceIcon type={device.type} />
                  <div>
                    <p className="font-medium">{device.name}</p>
                  </div>
                </div>
                {device.id !== selfDeviceId && (
                  <Button variant="ghost" size="icon" onClick={() => onSendFile(device)} aria-label={`Send file to ${device.name}`}>
                    <Send className="h-5 w-5 text-accent" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">Searching for devices on your network...</p>
          <p className="text-sm text-muted-foreground/80 mt-1">Make sure other devices have this page open.</p>
        </div>
      )}
    </div>
  );
}
