import { Notification } from "@/types/notification";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Check, Trash2, Info, CheckCircle2, Clock, BookOpen, AlertTriangle, AlertOctagon 
} from "lucide-react";

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
  onDismiss: (id: number) => void;
}

const NotificationCard = ({ notification, onMarkAsRead, onDismiss }: NotificationCardProps) => {
  // 1. Icon Logic based on Type/Priority
  const getIcon = () => {
    if (notification.priority === 'CRITICAL') return <AlertOctagon className="w-5 h-5 text-destructive" />;
    
    switch (notification.type) {
      case 'RETURN_OVERDUE': return <AlertTriangle className="w-5 h-5 text-destructive" />;
      case 'RETURN_DUE': return <Clock className="w-5 h-5 text-amber-500" />;
      case 'STUDENT_REQUEST': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'NEW_ARRIVAL': return <BookOpen className="w-5 h-5 text-blue-500" />;
      default: return <Info className="w-5 h-5 text-slate-400" />;
    }
  };

  // 2. Styling based on Priority
  const getBorderColor = () => {
    switch (notification.priority) {
      case 'CRITICAL': return "border-l-destructive bg-red-50/10";
      case 'HIGH': return "border-l-amber-500 bg-amber-50/10";
      case 'MEDIUM': return "border-l-blue-500 bg-blue-50/5";
      default: return "border-l-slate-300 hover:bg-slate-50";
    }
  };

  return (
    <div 
      className={cn(
        "group relative flex gap-4 p-4 transition-all duration-200 border-l-4 border-b border-r border-t border-slate-100 bg-white",
        getBorderColor(),
        !notification.isRead && "bg-white shadow-sm" // Highlight unread
      )}
    >
      {/* Icon */}
      <div className="flex-shrink-0 mt-1">
        {getIcon()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <h4 className={cn("text-sm font-semibold", !notification.isRead ? "text-slate-900" : "text-slate-600")}>
            {notification.title}
            {/* Unread Dot */}
            {!notification.isRead && (
              <span className="inline-block w-2 h-2 bg-blue-500 rounded-full ml-2 align-middle animate-pulse" />
            )}
          </h4>
          <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
            {new Date(notification.timestamp).toLocaleDateString()}
          </span>
        </div>
        
        <p className={cn("text-sm mt-1 line-clamp-2", !notification.isRead ? "text-slate-800" : "text-slate-500")}>
          {notification.message}
        </p>
        
        <p className="text-[10px] text-slate-400 mt-1.5">
           {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {/* Actions (Visible on Hover or if Unread) */}
      <div className="flex flex-col gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        {!notification.isRead && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-green-100 hover:text-green-700 text-slate-400" 
            onClick={() => onMarkAsRead(notification.id)}
            title="Mark as Read"
          >
            <Check className="w-4 h-4" />
          </Button>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 hover:bg-red-100 hover:text-red-700 text-slate-300" 
          onClick={() => onDismiss(notification.id)}
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default NotificationCard;