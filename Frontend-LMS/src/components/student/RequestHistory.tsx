import { BookRequest } from "@/types/loan";
import { Clock, CheckCircle, XCircle, Package, Book } from "lucide-react";

interface RequestHistoryProps {
  requests: BookRequest[];
}

export function RequestHistory({ requests }: RequestHistoryProps) {
  const getStatusBadge = (status: BookRequest['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case 'Approved':
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case 'Denied':
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Denied
          </span>
        );
      case 'Ordered':
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
            <Package className="w-3 h-3" /> Ordered
          </span>
        );
    }
  };

  const getUrgencyBadge = (urgency: BookRequest['urgency']) => {
    switch (urgency) {
      case 'High':
        return <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded text-xs">High</span>;
      case 'Important':
        return <span className="px-2 py-0.5 bg-orange-100 text-orange-600 rounded text-xs">Important</span>;
      default:
        return null;
    }
  };

  if (requests.length === 0) {
    return (
      <div className="text-center py-8">
        <Book className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No book requests yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <div 
          key={request.id} 
          className="flex items-center gap-4 p-4 bg-card rounded-lg hover:bg-muted/30 transition-colors"
        >
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Book className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-secondary">{request.bookTitle}</p>
              {getUrgencyBadge(request.urgency)}
            </div>
            {request.author && (
              <p className="text-sm text-muted-foreground">{request.author}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Requested on {request.createdAt}
            </p>
          </div>
          <div>
            {getStatusBadge(request.status)}
          </div>
        </div>
      ))}
    </div>
  );
}
