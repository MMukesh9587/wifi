import type { Device } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Laptop, Smartphone, Plus, Send } from "lucide-react";

type DeviceListProps = {
  devices: Device[];
  selfDeviceId: string | null;
  onSendFile: (device: Device) => void;
  onAddDevice: () => void;
};

const DeviceIcon = ({ type }: { type: Device["type"] }) => {
  if (type === 'laptop') return <Laptop className="h-6 w-6 text-muted-foreground" />;
  return <Smartphone className="h-6 w-6 text-muted-foreground" />;
};

export default function DeviceList({ devices, selfDeviceId, onSendFile, onAddDevice }: DeviceListProps) {
  const selfDevice = devices.find(d => d.id === selfDeviceId);
  const otherDevices = devices.filter(d => d.id !== selfDeviceId && d.status === 'online');

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight mb-4">Connected Devices</h2>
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
                  <p className="text-xs text-muted-foreground">Code: {device.pairingCode}</p>
                </div>
              </div>
              <Button size="icon" variant="ghost" onClick={() => onSendFile(device)}>
                <Send className="h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        ))}
         <Card className="border-dashed">
            <CardContent className="p-6 flex flex-col items-center justify-center h-full">
                <Button variant="ghost" className="h-16 w-16 rounded-full p-0" onClick={onAddDevice}>
                    <Plus className="h-8 w-8 text-muted-foreground" />
                </Button>
                <p className="text-sm font-medium mt-2">Add Device</p>
                <p className="text-xs text-muted-foreground">Enter pairing code</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
