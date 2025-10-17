import type { Device } from "@/types";
import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

type SendFileDialogProps = {
  recipient: Device;
  onSend: (file: File, recipient: Device) => void;
  onOpenChange: (open: boolean) => void;
};

export default function SendFileDialog({ recipient, onSend, onOpenChange }: SendFileDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleSendClick = () => {
    if (selectedFile) {
      onSend(selectedFile, recipient);
    } else {
      toast({
        title: "No file selected",
        description: "Please select a file to send.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send file to {recipient.name}</DialogTitle>
          <DialogDescription>
            Select a file from your device to transfer.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            className="file:text-primary-foreground"
          />
          {selectedFile && (
            <p className="text-sm text-muted-foreground mt-2">
              Selected: {selectedFile.name}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSendClick} disabled={!selectedFile} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            Send File
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
