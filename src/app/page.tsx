"use client";

import { useState, useEffect } from "react";
import type { Device, Transfer } from "@/types";
import Header from "@/components/wifi-share/Header";
import DeviceList from "@/components/wifi-share/DeviceList";
import TransferList from "@/components/wifi-share/TransferList";
import SendFileDialog from "@/components/wifi-share/SendFileDialog";
import AddDeviceDialog from "@/components/wifi-share/AddDeviceDialog";
import { useFirebase, useMemoFirebase } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, serverTimestamp, query, where } from "firebase/firestore";

function formatFileSize(bytes: number, decimalPoint?: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1000;
  const dm = decimalPoint || 2;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}


export default function Home() {
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const [sendingToDevice, setSendingToDevice] = useState<Device | null>(null);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [pairingCode, setPairingCode] = useState<string>('');

  // Sign in the user anonymously
  useEffect(() => {
    if (isUserLoading || user) return;
    initiateAnonymousSignIn(auth);
  }, [isUserLoading, user, auth]);
  
  // Set pairing code once we have a user
  useEffect(() => {
    if (user) {
      const code = user.uid.slice(-4).toUpperCase();
      setPairingCode(code);
    }
  }, [user]);

  // Set up device document
  useEffect(() => {
    if (!user || !firestore) return;
    const deviceRef = doc(firestore, "devices", user.uid);
    const deviceData = {
      name: "My Device",
      type: "laptop",
      status: "online",
      lastSeen: serverTimestamp(),
      pairingCode: user.uid.slice(-4).toUpperCase(),
    };
    setDocumentNonBlocking(deviceRef, deviceData, { merge: true });
  }, [user, firestore]);
  
  // Queries for devices and transfers
  const devicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "devices");
  }, [firestore]);

  const transfersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, "file_transfers"), where("participants", "array-contains", user.uid));
  }, [firestore, user]);
  
  const { data: devices } = useCollection<Device>(devicesQuery);
  const { data: transfers } = useCollection<Transfer>(transfersQuery);

  const handleStartSendFile = (device: Device) => {
    setSendingToDevice(device);
  };

  const handleSendFile = async (file: File, recipient: Device) => {
    if (!user || !firestore) return;

    const newTransfer: Omit<Transfer, 'id'> = {
      filename: file.name,
      fileSize: formatFileSize(file.size),
      fileType: file.type,
      progress: 0,
      senderDeviceId: user.uid,
      receiverDeviceId: recipient.id,
      participants: [user.uid, recipient.id],
      status: 'queued',
      startTime: new Date(),
    };
    
    addDocumentNonBlocking(collection(firestore, "file_transfers"), newTransfer);

    setSendingToDevice(null);
  };

  const handleAddDevice = (code: string) => {
    console.log("Attempting to pair with code:", code);
    // Future implementation: Find device with this pairing code in Firestore
    // and establish a WebRTC connection.
    setIsAddDeviceOpen(false);
  }

  const otherDevices = useMemoFirebase(() => devices?.filter(d => d.id !== user?.uid && d.status === 'online') || [], [devices, user]);
  
  const sentTransfers = useMemoFirebase(() => transfers?.filter(t => t.senderDeviceId === user?.uid).map(t => ({...t, direction: 'outgoing' as const, peer: devices?.find(d => d.id === t.receiverDeviceId)})) || [], [transfers, user, devices]);
  const receivedTransfers = useMemoFirebase(() => transfers?.filter(t => t.receiverDeviceId === user?.uid).map(t => ({...t, direction: 'incoming' as const, peer: devices?.find(d => d.id === t.senderDeviceId)})) || [], [transfers, user, devices]);

  if (isUserLoading || !user) {
    return <div className="flex justify-center items-center min-h-screen">Connecting...</div>;
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header pairingCode={pairingCode} />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-8">
          <DeviceList devices={devices || []} selfDeviceId={user.uid} onSendFile={handleStartSendFile} onAddDevice={() => setIsAddDeviceOpen(true)} />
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
      {isAddDeviceOpen && (
        <AddDeviceDialog 
          onConnect={handleAddDevice}
          onOpenChange={(open) => !open && setIsAddDeviceOpen(false)}
        />
      )}
    </div>
  );
}
