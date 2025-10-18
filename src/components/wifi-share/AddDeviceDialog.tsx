import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AddDeviceDialogProps = {
  onConnect: (code: string) => void;
  onOpenChange: (open: boolean) => void;
};

export default function AddDeviceDialog({ onConnect, onOpenChange }: AddDeviceDialogProps) {
  const [code, setCode] = useState("");

  const handleConnectClick = () => {
    if (code) {
      onConnect(code.toUpperCase());
    }
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a new device</DialogTitle>
          <DialogDescription>
            Enter the 4-digit pairing code from the other device to connect.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Input 
            placeholder="Pairing Code" 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={4}
            className="text-center text-2xl font-mono tracking-[0.5em] uppercase"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleConnectClick} disabled={code.length !== 4}>
            Connect
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
