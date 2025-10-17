export interface Device {
  id: string;
  name: string;
  type: 'laptop' | 'smartphone';
  isSelf: boolean;
}

export type TransferStatus = 'queued' | 'transferring' | 'completed' | 'failed';

export interface Transfer {
  id: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  progress: number;
  direction: 'outgoing' | 'incoming';
  status: TransferStatus;
  peer: Device;
}
