export interface Device {
  id: string;
  name: string;
  type: 'laptop' | 'smartphone';
  status: 'online' | 'offline';
  lastSeen?: Date;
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
  startTime: Date;
  endTime?: Date;
  // These fields are added on the client
  direction?: 'outgoing' | 'incoming';
  peer?: Device;
}
