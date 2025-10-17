"use client";

import type { Device, Transfer } from "@/types";
import { useState, useEffect } from "react";
import Header from "@/components/wifi-share/Header";
import DeviceList from "@/components/wifi-share/DeviceList";
import TransferList from "@/components/wifi-share/TransferList";
import SendFileDialog from "@/components/wifi-share/SendFileDialog";

const initialDevices: Device[] = [
  { id: 'device-self', name: 'My Device', type: 'laptop', isSelf: true },
  { id: 'device-2', name: 'Galaxy Z Fold', type: 'smartphone', isSelf: false },
  { id: 'device-3', name: 'Pixel 8 Pro', type: 'smartphone', isSelf: false },
];

const mockIncomingFile: Transfer = {
  id: `transfer-incoming-${Date.now()}`,
  fileName: "project-brief.pdf",
  fileSize: "2.1 MB",
  fileType: "application/pdf",
  progress: 0,
  direction: "incoming",
  status: "queued",
  peer: { id: "device-4", name: "Sarah's iPhone", type: "smartphone", isSelf: false },
};

function formatFileSize(bytes: number, decimalPoint?: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1000;
  const dm = decimalPoint || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}


export default function Home() {
  const [devices, setDevices] = useState<Device[]>(initialDevices);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [sendingToDevice, setSendingToDevice] = useState<Device | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const incomingFileTimer = setTimeout(() => {
      if (!transfers.some(t => t.direction === 'incoming')) {
        setTransfers(prev => [{...mockIncomingFile, status: "transferring"}, ...prev]);
      }
    }, 8000);

    const progressInterval = setInterval(() => {
      setTransfers(currentTransfers => {
        if (currentTransfers.every(t => t.status !== 'transferring' && t.status !== 'queued')) {
          return currentTransfers;
        }

        return currentTransfers.map(t => {
          if ((t.status === 'transferring' || t.status === 'queued') && t.progress < 100) {
            let newProgress = t.status === 'queued' ? 0 : t.progress;
            newProgress += Math.random() * 20;
            if (newProgress >= 100) {
              return { ...t, progress: 100, status: 'completed' };
            }
            return { ...t, progress: newProgress, status: 'transferring' };
          }
          return t;
        });
      });
    }, 1000);

    return () => {
      clearTimeout(incomingFileTimer);
      clearInterval(progressInterval);
    };
  }, [isClient, transfers]);
  
  const handleStartSendFile = (device: Device) => {
    setSendingToDevice(device);
  };

  const handleSendFile = (file: File, recipient: Device) => {
    const newTransfer: Transfer = {
      id: `transfer-outgoing-${Date.now()}`,
      fileName: file.name,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      progress: 0,
      direction: 'outgoing',
      status: 'queued',
      peer: recipient,
    };
    setTransfers(prev => [newTransfer, ...prev]);
    setSendingToDevice(null);
  };

  if (!isClient) {
    return null;
  }
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-8">
          <DeviceList devices={devices} onSendFile={handleStartSendFile} />
          <TransferList transfers={transfers} />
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
