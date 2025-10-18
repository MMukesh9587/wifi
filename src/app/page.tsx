"use client";

import { useState, useEffect, useMemo } from "react";
import type { Device } from "@/types";
import { type Transfer } from "@/types";
import Header from "@/components/wifi-share/Header";
import DeviceList from "@/components/wifi-share/DeviceList";
import TransferList from "@/components/wifi-share/TransferList";
import SendFileDialog from "@/components/wifi-share/SendFileDialog";

// Mock Data
const mockDevices: Device[] = [
  { id: 'device-1', name: 'My Laptop', type: 'laptop', status: 'online' },
  { id: 'device-2', name: 'Living Room TV', type: 'laptop', status: 'online' },
  { id: 'device-3', name: 'Jane\'s Phone', type: 'smartphone', status: 'online' },
  { id: 'device-4', name: 'Office Desktop', type: 'laptop', status: 'offline' },
];

const mockTransfers: Omit<Transfer, 'direction' | 'peer'>[] = [
    {
        id: '1',
        filename: 'vacation-photo.jpg',
        fileSize: '4.2 MB',
        fileType: 'image/jpeg',
        progress: 100,
        senderDeviceId: 'device-2',
        receiverDeviceId: 'device-1',
        participants: ['device-2', 'device-1'],
        status: 'completed',
        startTime: new Date(Date.now() - 10000),
    },
    {
        id: '2',
        filename: 'project-report.pdf',
        fileSize: '1.8 MB',
        fileType: 'application/pdf',
        progress: 75,
        senderDeviceId: 'device-1',
        receiverDeviceId: 'device-3',
        participants: ['device-1', 'device-3'],
        status: 'transferring',
        startTime: new Date(),
    },
    {
        id: '3',
        filename: 'monthly_budget.xlsx',
        fileSize: '256 KB',
        fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        progress: 100,
        senderDeviceId: 'device-3',
        receiverDeviceId: 'device-1',
        participants: ['device-3', 'device-1'],
        status: 'completed',
        startTime: new Date(Date.now() - 20000),
    },
];

function formatFileSize(bytes: number, decimalPoint?: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1000;
  const dm = decimalPoint || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}


export default function Home() {
  const [localDeviceId, setLocalDeviceId] = useState<string>('device-1');
  const [devices, setDevices] = useState<Device[]>(mockDevices);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [sendingToDevice, setSendingToDevice] = useState<Device | null>(null);

  useEffect(() => {
    setIsClient(true);
    // Process mock transfers to add direction and peer info
    const processed = mockTransfers.map(t => {
      const isOutgoing = t.senderDeviceId === localDeviceId;
      const peerId = isOutgoing ? t.receiverDeviceId : t.senderDeviceId;
      const peerDevice = mockDevices.find(d => d.id === peerId);
      return {
        ...t,
        direction: isOutgoing ? 'outgoing' : 'incoming',
        peer: peerDevice || { id: peerId, name: 'Unknown Device', type: 'smartphone', status: 'offline' }
      };
    })
    .sort((a,b) => b.startTime.getTime() - a.startTime.getTime());
    setTransfers(processed as Transfer[]);
  }, [localDeviceId]);
  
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
      <Header />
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
