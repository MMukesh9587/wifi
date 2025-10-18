import { FieldValue } from "firebase/firestore";

export interface Device {
  id: string;
  name: string;
  type: 'laptop' | 'smartphone';
  status: 'online' | 'offline';
  lastSeen?: FieldValue;
  uid?: string; // Made optional as it's not strictly required for p2p
}

export type TransferStatus = 'queued' | 'transferring' | 'completed' | 'failed';

export interface Transfer {
  id: string;
  filename: string;
  fileSize: string;
  fileType: string;
  progress: number;
  senderDeviceId: string;
  receiverDeviceId: string;
  participants: string[]; // [senderDeviceId, receiverDeviceId]
  status: TransferStatus;
  startTime: FieldValue;
  endTime?: FieldValue;
  // These fields are added on the client
  direction?: 'outgoing' | 'incoming';
  peer?: Device;
}
