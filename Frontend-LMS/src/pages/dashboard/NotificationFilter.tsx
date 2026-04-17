import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { X, Filter } from "lucide-react";
import { NotificationPriority, NotificationType } from "@/types/notification";

interface NotificationFilterProps {
  selectedTypes: NotificationType[];
  selectedPriorities: NotificationPriority[];
  showOnlyUnread: boolean;
  onTypeToggle: (type: NotificationType) => void;
  onPriorityToggle: (priority: NotificationPriority) => void;
  onUnreadToggle: () => void;
  onClearFilters: () => void;
}

const NotificationFilter = ({
  selectedPriorities,
  showOnlyUnread,
  onPriorityToggle,
  onUnreadToggle,
  onClearFilters
}: NotificationFilterProps) => {
  
  const priorities: NotificationPriority[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

  return (
    <div className="p-4 bg-slate-50 border-b border-slate-200 animate-in slide-in-from-top-2">
      <div className="flex flex-col gap-4">
        
        {/* Row 1: Toggles */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Switch id="unread-mode" checked={showOnlyUnread} onCheckedChange={onUnreadToggle} />
            <Label htmlFor="unread-mode" className="text-sm font-medium text-slate-700 cursor-pointer">Show unread only</Label>
          </div>
          
          {(selectedPriorities.length > 0 || showOnlyUnread) && (
            <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-xs text-slate-500 h-auto p-0 hover:bg-transparent hover:text-slate-800">
              <X className="w-3 h-3 mr-1" /> Clear filters
            </Button>
          )}
        </div>

        {/* Row 2: Priority Badges */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Filter className="w-3 h-3" /> Filter by Priority
          </div>
          <div className="flex flex-wrap gap-2">
            {priorities.map(p => (
              <Badge
                key={p}
                variant={selectedPriorities.includes(p) ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                    selectedPriorities.includes(p) 
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                    : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-300'
                }`}
                onClick={() => onPriorityToggle(p)}
              >
                {p}
              </Badge>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default NotificationFilter;