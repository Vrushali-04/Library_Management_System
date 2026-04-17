import { Filter, X, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { NotificationType, NotificationPriority } from "src/types/notification";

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
  selectedTypes,
  selectedPriorities,
  showOnlyUnread,
  onTypeToggle,
  onPriorityToggle,
  onUnreadToggle,
  onClearFilters,
}: NotificationFilterProps) => {
  const types: { value: NotificationType; label: string }[] = [
    { value: "low_stock", label: "Low Stock" },
    { value: "damaged", label: "Damaged" },
    { value: "issue_request", label: "Issue Requests" },
    { value: "return_due", label: "Due Soon" },
    { value: "return_overdue", label: "Overdue" },
    { value: "librarian_request", label: "Librarian" },
    { value: "student_request", label: "Student" },
    { value: "new_arrival", label: "New Arrivals" },
  ];

  const priorities: { value: NotificationPriority; label: string }[] = [
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ];

  const hasActiveFilters =
    selectedTypes.length > 0 ||
    selectedPriorities.length > 0 ||
    showOnlyUnread;

  return (
    <div className="border-b bg-background px-4 py-3">
      <div className="flex items-center justify-between">
        {/* LEFT */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>

          {/* UNREAD */}
          <Button
            size="sm"
            variant={showOnlyUnread ? "default" : "outline"}
            onClick={onUnreadToggle}
          >
            Unread
          </Button>

          {/* PRIORITY DROPDOWN */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                Priority
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {priorities.map((p) => (
                <DropdownMenuCheckboxItem
                  key={p.value}
                  checked={selectedPriorities.includes(p.value)}
                  onCheckedChange={() => onPriorityToggle(p.value)}
                >
                  {p.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* TYPE DROPDOWN */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                Type
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-64 overflow-auto">
              {types.map((t) => (
                <DropdownMenuCheckboxItem
                  key={t.value}
                  checked={selectedTypes.includes(t.value)}
                  onCheckedChange={() => onTypeToggle(t.value)}
                >
                  {t.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* RIGHT */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-muted-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
};

export default NotificationFilter;
