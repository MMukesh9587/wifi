"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth, useCollection, useFirebase, useUser, useMemoFirebase } from "@/firebase";
import { collection, doc, serverTimestamp, setDoc, query, where, onSnapshot } from "firebase/firestore";
import { signInAnonymously } from 'firebase/auth';

import type { Device } from "@/types";
import { type Transfer } from "@/types";
import Header from "@/components/wifi-share/Header";
import DeviceList from "@/components/wifi-share/DeviceList";
import TransferList from "@/components/wifi-share/TransferList";
import SendFileDialog from "@/components/wifi-share/SendFileDialog";
import { addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";

function formatFileSize(bytes: number, decimalPoint?: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1000;
  const dm = decimalPoint || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}


export default function Home() {
  const { firestore, auth } = useFirebase();
  const { user, isUserLoading } = useUser();
  
  const [localDeviceId, setLocalDeviceId] = useState<string | null>(null);
  
  const devicesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'devices'));
  }, [firestore, user]);
  const { data: devices, isLoading: devicesLoading } = useCollection<Device>(devicesQuery);

  const transfersQuery = useMemoFirebase(() => {
    if (!firestore || !localDeviceId || !user) return null;
    return query(
      collection(firestore, 'file_transfers'),
      where('participants', 'array-contains', localDeviceId)
    );
  }, [firestore, localDeviceId, user]);
  const { data: transfers, isLoading: transfersLoading } = useCollection<Transfer>(transfersQuery);

  const [isClient, setIsClient] = useState(false);
  const [sendingToDevice, setSendingToDevice] = useState<Device | null>(null);

  useEffect(() => {
    setIsClient(true);
    const existingDeviceId = localStorage.getItem('deviceId');
    if (existingDeviceId) {
      setLocalDeviceId(existingDeviceId);
    } else if (firestore) {
      const newDeviceId = doc(collection(firestore, 'devices')).id;
      localStorage.setItem('deviceId', newDeviceId);
      setLocalDeviceId(newDeviceId);
    }
  }, [firestore]);

  useEffect(() => {
    if (!user && !isUserLoading && auth) {
      signInAnonymously(auth);
    }
  }, [user, isUserLoading, auth]);

  useEffect(() => {
    if (user && localDeviceId && firestore) {
      const deviceRef = doc(firestore, "devices", localDeviceId);
      const deviceData: Omit<Device, 'id' | 'uid'> = {
        // A real app would get this from the user or device OS
        name: navigator.userAgent.includes("Mobi") ? "Mobile Device" : "Desktop PC",
        type: navigator.userAgent.includes("Mobi") ? 'smartphone' : 'laptop',
        status: 'online',
        lastSeen: serverTimestamp() as any,
      };
      setDocumentNonBlocking(deviceRef, deviceData, { merge: true });

      const handleVisibilityChange = () => {
        const newStatus = document.visibilityState === 'visible' ? 'online' : 'offline';
        setDocumentNonBlocking(deviceRef, { status: newStatus, lastSeen: serverTimestamp() }, { merge: true });
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        setDocumentNonBlocking(deviceRef, { status: 'offline', lastSeen: serverTimestamp() }, { merge: true });
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [user, localDeviceId, firestore]);
  
  const handleStartSendFile = (device: Device) => {
    setSendingToDevice(device);
  };

  const handleSendFile = async (file: File, recipient: Device) => {
    if (!localDeviceId || !firestore) return;

    const newTransfer: Omit<Transfer, 'id'> = {
      filename: file.name,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      progress: 0,
      senderDeviceId: localDeviceId,
      receiverDeviceId: recipient.id,
      participants: [localDeviceId, recipient.id],
      status: 'queued',
      startTime: serverTimestamp() as any,
    };
    
    const transfersCollection = collection(firestore, "file_transfers");
    await addDocumentNonBlocking(transfersCollection, newTransfer);

    setSendingToDevice(null);
  };

  const otherDevices = useMemo(() => devices?.filter(d => d.id !== localDeviceId && d.status === 'online') || [], [devices, localDeviceId]);
  
  const processedTransfers = useMemo(() => {
    if (!transfers || !devices) return [];
    return transfers.map(t => {
      const isOutgoing = t.senderDeviceId === localDeviceId;
      const peerId = isOutgoing ? t.receiverDeviceId : t.senderDeviceId;
      const peerDevice = devices.find(d => d.id === peerId);
      return {
        ...t,
        direction: isOutgoing ? 'outgoing' : 'incoming',
        peer: peerDevice || { id: peerId, name: 'Unknown Device', type: 'smartphone', uid: '', status: 'offline' }
      };
    })
    .sort((a,b) => (b.startTime?.seconds ?? 0) - (a.startTime?.seconds ?? 0));
  }, [transfers, devices, localDeviceId]);

  if (!isClient || devicesLoading || transfersLoading || isUserLoading) {
    // You can add a more sophisticated loading skeleton here
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }
  
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-8">
          <DeviceList devices={otherDevices || []} selfDeviceId={localDeviceId} onSendFile={handleStartSendFile} />
          <TransferList transfers={processedTransfers} localDeviceId={localDeviceId!} />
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
