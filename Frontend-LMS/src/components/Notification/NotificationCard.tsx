import { Notification } from "@/types/notification";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, XCircle, Info, CheckCircle2, Clock, BookOpen, AlertTriangle, AlertOctagon 
} from "lucide-react";

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
  onDismiss: (id: number) => void;
}

const NotificationCard = ({ notification, onMarkAsRead, onDismiss }: NotificationCardProps) => {
  const getIcon = () => {
    if (notification.priority === 'CRITICAL') return <AlertOctagon className="w-5 h-5 text-red-600" />;
    
    switch (notification.type) {
      case 'RETURN_OVERDUE': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'RETURN_DUE': return <Clock className="w-5 h-5 text-amber-600" />;
      case 'STUDENT_REQUEST': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'NEW_ARRIVAL': return <BookOpen className="w-5 h-5 text-blue-600" />;
      default: return <Info className="w-5 h-5 text-[#8C7B75]" />;
    }
  };

  return (
    <div className={cn(
        "flex flex-col sm:flex-row gap-4 p-4",
        !notification.isRead && "bg-white" 
      )}>
      
      {/* Icon Area */}
      <div className="flex-shrink-0 mt-1 hidden sm:block">
        <div className="p-2 bg-white rounded-full shadow-sm border border-[#E5D5BC]">
            {getIcon()}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start mb-1">
          <h4 className={cn(
              "text-sm font-bold tracking-tight flex items-center gap-2", 
              !notification.isRead ? "text-[#2C1810]" : "text-[#6B5D55]"
          )}>
            {/* Mobile Icon (Visible only on small screens) */}
            <span className="sm:hidden">{getIcon()}</span>
            
            {notification.title}
            
            {/* Unread Dot */}
            {!notification.isRead && (
              <span className="inline-block w-2 h-2 bg-[#A77B28] rounded-full animate-pulse shadow-[0_0_8px_rgba(167,123,40,0.5)]" />
            )}
          </h4>
          <span className="text-[11px] font-medium text-[#8C7B75] whitespace-nowrap ml-2">
            {new Date(notification.timestamp).toLocaleDateString()}
          </span>
        </div>
        
        <p className={cn("text-sm leading-relaxed", !notification.isRead ? "text-[#4A3B32]" : "text-[#8C7B75]")}>
          {notification.message}
        </p>
        
        <p className="text-[10px] text-[#A89995] mt-2 font-medium">
           {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {/* Actions: Text Buttons Matching Librarian Style */}
      <div className="flex flex-row sm:flex-col gap-2 self-start sm:self-center mt-3 sm:mt-0 sm:pl-4 sm:ml-2 sm:border-l border-[#F0E6D8] w-full sm:w-auto">
        {!notification.isRead && (
          <Button 
            size="sm"
            className="h-8 bg-green-600 hover:bg-green-700 text-white rounded-md shadow-sm text-xs px-3 flex-1 sm:flex-none justify-center"
            onClick={(e) => { e.stopPropagation(); onMarkAsRead(notification.id); }}
          >
            <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
            Mark Read
          </Button>
        )}
        <Button 
          size="sm"
          variant="outline"
          className="h-8 text-destructive border-destructive hover:bg-destructive/10 rounded-md bg-white text-xs px-3 flex-1 sm:flex-none justify-center"
          onClick={(e) => { e.stopPropagation(); onDismiss(notification.id); }}
        >
          <XCircle className="w-3.5 h-3.5 mr-1.5" />
          Delete
        </Button>
      </div>
    </div>
  );
};

export default NotificationCard;