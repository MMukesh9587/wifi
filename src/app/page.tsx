"use client";

import { useState, useEffect, useMemo } from "react";
import type { Device } from "@/types";
import { type Transfer } from "@/types";
import Header from "@/components/wifi-share/Header";
import DeviceList from "@/components/wifi-share/DeviceList";
import TransferList from "@/components/wifi-share/TransferList";
import SendFileDialog from "@/components/wifi-share/SendFileDialog";

function formatFileSize(bytes: number, decimalPoint?: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1000;
  const dm = decimalPoint || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}


export default function Home() {
  const [localDeviceId, setLocalDeviceId] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [sendingToDevice, setSendingToDevice] = useState<Device | null>(null);
  const [pairingCode, setPairingCode] = useState<string>('');

  useEffect(() => {
    setIsClient(true);
    const newLocalDeviceId = `device-${Math.random().toString(36).substring(2, 9)}`;
    setLocalDeviceId(newLocalDeviceId);
    
    // Generate a 4-digit pairing code
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setPairingCode(code);

    // In a real implementation with a signaling server,
    // you would register this device with its pairing code.
    const selfDevice: Device = { id: newLocalDeviceId, name: 'My Device', type: 'laptop', status: 'online' };
    setDevices([selfDevice]);
    
  }, []);
  
  const handleStartSendFile = (device: Device) => {
    setSendingToDevice(device);
  };

  const handleSendFile = async (file: File, recipient: Device) => {
    if (!localDeviceId) return;

    const newTransfer: Transfer = {
      id: `transfer-${Date.now()}`,
      filename: file.name,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      progress: 0,
      senderDeviceId: localDeviceId,
      receiverDeviceId: recipient.id,
      participants: [localDeviceId, recipient.id],
      status: 'queued',
      startTime: new Date(),
      direction: 'outgoing',
      peer: recipient,
    };
    
    // Add to state and simulate progress
    setTransfers(prev => [newTransfer, ...prev]);

    setTimeout(() => {
        setTransfers(prev => prev.map(t => t.id === newTransfer.id ? {...t, status: 'transferring', progress: 50} : t));
    }, 1000);
     setTimeout(() => {
        setTransfers(prev => prev.map(t => t.id === newTransfer.id ? {...t, status: 'completed', progress: 100} : t));
    }, 3000);


    setSendingToDevice(null);
  };

  const otherDevices = useMemo(() => devices?.filter(d => d.id !== localDeviceId && d.status === 'online') || [], [devices, localDeviceId]);
  
  const sentTransfers = useMemo(() => transfers.filter(t => t.direction === 'outgoing'), [transfers]);
  const receivedTransfers = useMemo(() => transfers.filter(t => t.direction === 'incoming'), [transfers]);

  if (!isClient) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header pairingCode={pairingCode} />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-8">
          <DeviceList devices={devices} selfDeviceId={localDeviceId} onSendFile={handleStartSendFile} />
          <TransferList sent={sentTransfers} received={receivedTransfers} />
        </div>
      </main>
      {sendingToDevice && (
        <SendFileDialog
          recipient={sendingToDevice}
          onSend={handleSendFile}
          onOpenChange={(open) => !open && setSendingToDevice(null)}
        />
      )}
    </div>
  );
}
