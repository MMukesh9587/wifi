import type { Transfer, TransferStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Clock, File, XCircle } from "lucide-react";

type TransferListProps = {
  sent: Transfer[];
  received: Transfer[];
};

const StatusIcon = ({ status }: { status: TransferStatus }) => {
  switch (status) {
    case 'transferring':
    case 'queued':
      return <Clock className="h-5 w-5 text-blue-500" />;
    case 'completed':
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case 'failed':
      return <XCircle className="h-5 w-5 text-red-500" />;
    default:
      return null;
  }
};

const TransferCard = ({ transfer }: { transfer: Transfer }) => {
  const isOutgoing = transfer.direction === 'outgoing';
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg transition-colors hover:bg-muted/50">
      <div className="flex-shrink-0">
         <File className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="flex-grow overflow-hidden">
        <p className="font-medium truncate">{transfer.filename}</p>
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <span>{transfer.fileSize}</span>
          <span className="text-muted-foreground/50">&bull;</span>
          <span>{isOutgoing ? `To ${transfer.peer?.name}` : `From ${transfer.peer?.name}`}</span>
        </div>
        {(transfer.status === 'transferring' || transfer.status === 'queued') && (
          <Progress value={transfer.progress} className="mt-2 h-2" />
        )}
      </div>
       <div className="flex-shrink-0">
        <StatusIcon status={transfer.status} />
       </div>
    </div>
  );
};

const TransferTabContent = ({ transfers, type }: { transfers: Transfer[], type: 'sent' | 'received' }) => {
    if (transfers.length === 0) {
        return (
            <div className="text-center py-10 text-muted-foreground">
                <p>No {type} transfers yet.</p>
            </div>
        )
    }
    return (
        <div className="space-y-2">
            {transfers.map(transfer => (
                <TransferCard key={transfer.id} transfer={transfer} />
            ))}
        </div>
    )
}

export default function TransferList({ sent, received }: TransferListProps) {
  if (sent.length === 0 && received.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Transfers</CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground">Your file transfers will appear here.</p>
                </div>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Transfers</CardTitle>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="sent">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="sent">
                        <ArrowUpFromLine className="h-4 w-4 mr-2"/>
                        Sent
                    </TabsTrigger>
                    <TabsTrigger value="received">
                        <ArrowDownToLine className="h-4 w-4 mr-2"/>
                        Received
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="sent">
                   <TransferTabContent transfers={sent} type="sent" />
                </TabsContent>
                <TabsContent value="received">
                    <TransferTabContent transfers={received} type="received" />
                </TabsContent>
            </Tabs>
      </CardContent>
    </Card>
  );
}
