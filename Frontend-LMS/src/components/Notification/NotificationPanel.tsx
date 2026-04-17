import { useState, useMemo } from 'react';
import {
  Bell, Search, CheckCheck, SlidersHorizontal, TrendingDown, AlertTriangle, Loader2,
  CheckSquare, CheckCircle, XCircle, ChevronLeft, ChevronRight
} from 'lucide-react';
import NotificationCard from './NotificationCard';
import NotificationFilter from './NotificationFilter';
import { NotificationType, NotificationPriority } from '@/types/notification'; 
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import Swal from "sweetalert2";

const NotificationPanel = () => {
  const { notifications, loading, markAsRead, markAllAsRead, deleteNotification, unreadCount } = useNotifications();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<NotificationType[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<NotificationPriority[]>([]);
  const [showOnlyUnread, setShowOnlyUnread] = useState(false);
  
  // Selection & Pagination
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filter Logic
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      if (showOnlyUnread && notification.isRead) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(notification.type)) return false;
      if (selectedPriorities.length > 0 && !selectedPriorities.includes(notification.priority)) return false;
      
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          notification.title.toLowerCase().includes(query) ||
          notification.message.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [notifications, searchQuery, selectedTypes, selectedPriorities, showOnlyUnread]);

  // Stats Logic
  const stats = useMemo(() => {
    const criticalCount = notifications.filter(n => !n.isRead && n.priority === 'CRITICAL').length;
    const requestCount = notifications.filter(n => !n.isRead && (n.type === 'ISSUE_REQUEST' || n.type === 'STUDENT_REQUEST')).length;
    return { unreadCount, criticalCount, requestCount };
  }, [notifications, unreadCount]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Selection Logic
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = paginatedNotifications.map(n => n.id);
      setSelectedIds(Array.from(new Set([...selectedIds, ...ids])));
    } else {
      const pageIds = new Set(paginatedNotifications.map(n => n.id));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) setSelectedIds(prev => [...prev, id]);
    else setSelectedIds(prev => prev.filter(item => item !== id));
  };

  const isAllSelected = paginatedNotifications.length > 0 && paginatedNotifications.every(n => selectedIds.includes(n.id));

  // Bulk Actions
  const handleBulkMarkRead = async () => {
    await Promise.all(selectedIds.map(id => markAsRead(id)));
    setSelectedIds([]);
    toast.success(`${selectedIds.length} notifications marked as read`);
  };

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
        title: `Delete ${selectedIds.length} Notifications?`,
        text: "This action cannot be undone.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Yes, Delete All'
    });

    if (result.isConfirmed) {
        await Promise.all(selectedIds.map(id => deleteNotification(id)));
        setSelectedIds([]);
        Swal.fire('Deleted!', 'Notifications have been cleared.', 'success');
    }
  };

  const handlePriorityToggle = (priority: NotificationPriority) => {
    setSelectedPriorities(prev => prev.includes(priority) ? prev.filter(p => p !== priority) : [...prev, priority]);
  };

  const handleClearFilters = () => {
    setSelectedTypes([]);
    setSelectedPriorities([]);
    setShowOnlyUnread(false);
  };

  if (loading && notifications.length === 0) {
      return (
          <div className="flex h-[50vh] items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      );
  }

  return (
    <div className="w-full bg-white rounded-2xl shadow-elegant overflow-hidden border border-[#E5D5BC]">

      {/* HEADER (Brown Theme) */}
      <div className="bg-[#2C1810] text-white p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#A77B28] opacity-10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-3.5 rounded-xl border border-white/10 backdrop-blur-sm">
              <Bell className="w-8 h-8 text-[#E5D5BC]" />
            </div>
            <div>
              <h1 className="text-3xl font-heading font-bold text-[#FDF8F3]">Notifications</h1>
              <p className="text-[#D4C5B0] text-sm mt-1">Stay updated with your library activity</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 relative z-10">
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <p className="text-[#D4C5B0] text-xs font-bold uppercase tracking-wider">Unread</p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-3xl font-bold text-[#A77B28]">{stats.unreadCount}</p>
              <Bell className="w-5 h-5 text-[#A77B28]" />
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <p className="text-[#D4C5B0] text-xs font-bold uppercase tracking-wider">Critical</p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-3xl font-bold text-red-400">{stats.criticalCount}</p>
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
            <p className="text-[#D4C5B0] text-xs font-bold uppercase tracking-wider">Requests</p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-3xl font-bold text-blue-400">{stats.requestCount}</p>
              <TrendingDown className="w-5 h-5 text-blue-400" />
            </div>
          </div>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="p-4 border-b border-[#E5D5BC] bg-[#FDF8F3] flex flex-col md:flex-row gap-3">
         <div className="relative flex-1">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7B75] w-4 h-4" />
           <input
             type="text"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             placeholder="Search alerts..."
             className="w-full pl-9 pr-4 py-2 border border-[#D4C5B0] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#A77B28]/20 text-[#4A3B32] placeholder:text-[#8C7B75]"
           />
         </div>
         
         <div className="flex gap-2">
           <Button
             variant="outline"
             onClick={() => setShowFilters(!showFilters)}
             className={`px-4 h-10 border-[#D4C5B0] text-[#4A3B32] hover:bg-[#F9F5F0] ${showFilters ? 'bg-[#2C1810] text-white border-[#2C1810] hover:bg-[#2C1810]/90' : 'bg-white'}`}
           >
             <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
           </Button>
           <Button
             variant="outline"
             onClick={markAllAsRead}
             disabled={unreadCount === 0}
             className="px-4 h-10 bg-white border-[#D4C5B0] text-[#4A3B32] hover:bg-[#F9F5F0]"
           >
             <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
           </Button>
         </div>
      </div>

      {/* FILTER PANEL */}
      {showFilters && (
        <NotificationFilter
          selectedTypes={selectedTypes}
          selectedPriorities={selectedPriorities}
          showOnlyUnread={showOnlyUnread}
          onTypeToggle={(type) => setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type])}
          onPriorityToggle={handlePriorityToggle}
          onUnreadToggle={() => setShowOnlyUnread(!showOnlyUnread)}
          onClearFilters={handleClearFilters}
        />
      )}

      {/* BULK ACTIONS BAR */}
      {selectedIds.length > 0 ? (
          <div className="flex items-center justify-between bg-amber-50 p-3 border-b border-[#E5D5BC] animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2 px-4">
                  <CheckSquare className="w-4 h-4 text-[#A77B28]" />
                  <span className="text-sm font-medium text-[#4A3B32]">{selectedIds.length} selected</span>
              </div>
              <div className="flex gap-2 mr-4">
                  <Button 
                      size="sm" 
                      onClick={handleBulkMarkRead} 
                      className="bg-green-600 hover:bg-green-700 text-white h-8 shadow-sm"
                  >
                      <CheckCircle className="w-4 h-4 mr-1.5"/> Mark Read
                  </Button>
                  <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={handleBulkDelete} 
                      className="text-destructive border-destructive hover:bg-destructive/10 h-8 bg-white"
                  >
                      <XCircle className="w-4 h-4 mr-1.5"/> Delete
                  </Button>
              </div>
          </div>
      ) : (
          // SELECT ALL HEADER
          <div className="flex items-center bg-[#FDF8F3] p-3 border-b border-[#E5D5BC]">
              <div className="pl-4 pr-2 pt-1">
                  <Checkbox 
                      checked={isAllSelected && paginatedNotifications.length > 0}
                      onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                      className="border-[#D4C5B0] data-[state=checked]:bg-[#A77B28] data-[state=checked]:border-[#A77B28]"
                  />
              </div>
              <span className="text-xs font-bold text-[#8C7B75] uppercase tracking-wider ml-2">Select All</span>
          </div>
      )}

      {/* LIST */}
      <div className="bg-white min-h-[400px]">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-24 flex flex-col items-center">
            <div className="bg-[#F9F5F0] p-6 rounded-full mb-4">
                <Bell className="w-10 h-10 text-[#D4C5B0]" />
            </div>
            <h3 className="text-lg font-bold text-[#2C1810]">No notifications found</h3>
            <p className="text-[#8C7B75]">You're all caught up!</p>
          </div>
        ) : (
          <div>
            {paginatedNotifications.map((notification) => (
              <div 
                  key={notification.id} 
                  className={`flex items-start border-b border-[#F0E6D8] transition-colors ${
                      selectedIds.includes(notification.id) ? 'bg-[#FAF7F2]' : 'hover:bg-[#FCFBF9]'
                  }`}
              >
                  <div className="pl-6 pr-4 pt-6">
                      <Checkbox 
                          checked={selectedIds.includes(notification.id)}
                          onCheckedChange={(checked) => handleSelectOne(notification.id, checked as boolean)}
                          className="border-[#D4C5B0] data-[state=checked]:bg-[#A77B28] data-[state=checked]:border-[#A77B28]"
                      />
                  </div>
                  <div className="flex-1">
                      <NotificationCard
                          notification={notification}
                          onMarkAsRead={markAsRead}
                          onDismiss={deleteNotification}
                      />
                  </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {filteredNotifications.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-[#FDF8F3] border-t border-[#E5D5BC]">
              <div className="flex items-center gap-2 text-sm text-[#8C7B75]">
                  <span>Rows per page:</span>
                  <Select 
                      value={String(itemsPerPage)} 
                      onValueChange={(val) => { setItemsPerPage(Number(val)); setCurrentPage(1); }}
                  >
                      <SelectTrigger className="w-[70px] h-8 bg-white border-[#D4C5B0]">
                          <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="5">5</SelectItem>
                          <SelectItem value="10">10</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                      </SelectContent>
                  </Select>
                  <span className="hidden sm:inline">
                      | Page {currentPage} of {totalPages}
                  </span>
              </div>

              <div className="flex gap-2">
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="bg-white h-8 border-[#D4C5B0] text-[#4A3B32] hover:bg-[#F9F5F0]"
                  >
                      <ChevronLeft className="w-4 h-4 mr-1"/> Previous
                  </Button>
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="bg-white h-8 border-[#D4C5B0] text-[#4A3B32] hover:bg-[#F9F5F0]"
                  >
                      Next <ChevronRight className="w-4 h-4 ml-1"/>
                  </Button>
              </div>
          </div>
      )}

    </div>
  );
};

export default NotificationPanel;