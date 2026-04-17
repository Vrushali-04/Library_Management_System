import { useState, useEffect, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Search,
  Filter,
  Trash2,
  Check,
  ArrowUpDown,
  ListFilter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { members } from "@/lib/api";

const AdminRegistrations = () => {
  const [rawUsers, setRawUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // --- Table State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [dateSort, setDateSort] = useState<"newest" | "oldest">("newest");
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<number[]>([]); 

  // --- Modal States ---
  const [approveModal, setApproveModal] = useState(false);
  const [rejectModal, setRejectModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("");

  const fetchPending = async () => {
    try {
      setLoading(true);
      const data = await members.getPending();
      setRawUsers(data);
      setSelectedIds([]); 
    } catch (error) {
      toast.error("Failed to load pending registrations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  // --- DATA PROCESSING ---
  const processedData = useMemo(() => {
    let data = [...rawUsers];

    // 1. Search Filter
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      data = data.filter(u => 
        u.name.toLowerCase().includes(lowerQuery) || 
        u.email.toLowerCase().includes(lowerQuery)
      );
    }

    // 2. Role Filter (Header Based)
    if (roleFilter !== "ALL") {
      data = data.filter(u => u.role === roleFilter);
    }

    // 3. Date Sort (Header Based)
    data.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateSort === "newest" ? dateB - dateA : dateA - dateB;
    });

    return data;
  }, [rawUsers, searchQuery, roleFilter, dateSort]);

  // Paginate
  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- Bulk Actions ---
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const idsOnPage = paginatedData.map(u => u.id);
      setSelectedIds(prev => Array.from(new Set([...prev, ...idsOnPage])));
    } else {
      const idsOnPage = new Set(paginatedData.map(u => u.id));
      setSelectedIds(prev => prev.filter(id => !idsOnPage.has(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  const handleBulkApprove = async () => {
    const result = await Swal.fire({
      title: `Approve ${selectedIds.length} Users?`,
      text: "Credentials will be emailed to all selected users.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      confirmButtonText: 'Yes, Approve All'
    });

    if (result.isConfirmed) {
      Swal.fire({ title: 'Processing...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      try {
        await Promise.all(selectedIds.map(id => members.approve(id)));
        await Swal.fire('Success!', `Approved ${selectedIds.length} users.`, 'success');
        fetchPending();
      } catch (error) {
        Swal.fire('Error', 'Some approvals failed.', 'error');
        fetchPending(); 
      }
    }
  };

  const handleBulkReject = async () => {
    const result = await Swal.fire({
      title: `Reject ${selectedIds.length} Users?`,
      text: "This cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, Reject All'
    });

    if (result.isConfirmed) {
      Swal.fire({ title: 'Processing...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      try {
        await Promise.all(selectedIds.map(id => members.reject(id)));
        await Swal.fire('Rejected', `${selectedIds.length} users removed.`, 'success');
        fetchPending();
      } catch (error) {
        Swal.fire('Error', 'Some rejections failed.', 'error');
        fetchPending();
      }
    }
  };

  // --- Single Actions ---
  const handleApprove = (student: any) => { setSelectedStudent(student); setApproveModal(true); };
  const handleReject = (student: any) => { setSelectedStudent(student); setRejectModal(true); };

  const confirmApprove = async () => {
    setApproveModal(false);
    Swal.fire({ title: 'Approving...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      await members.approve(selectedStudent.id);
      Swal.fire('Approved!', `Credentials sent to ${selectedStudent.email}`, 'success');
      fetchPending(); 
    } catch (error) {
      Swal.fire('Error', 'Approval failed', 'error');
    }
  };

  const confirmReject = async () => {
    setRejectModal(false);
    try {
      await members.reject(selectedStudent.id);
      Swal.fire('Rejected', 'Request removed.', 'success');
      fetchPending();
    } catch (error) {
      toast.error("Rejection failed");
    }
  };

  if (loading) {
    return (
        <DashboardLayout role="admin">
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Pending Registrations</h2>
        <p className="text-muted-foreground">Review and approve new account requests.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border/50 relative">
        
        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="absolute top-0 left-0 right-0 z-10 bg-secondary text-white p-3 rounded-t-xl flex items-center justify-between animate-in slide-in-from-top-2 shadow-lg">
             <div className="flex items-center gap-4 px-4">
               <span className="font-bold">{selectedIds.length} Selected</span>
             </div>
             <div className="flex gap-2 mr-2">
               <Button size="sm" onClick={handleBulkApprove} className="bg-green-600 hover:bg-green-700 border-none text-white h-8">
                 <Check className="w-4 h-4 mr-1"/> Approve Selected
               </Button>
               <Button size="sm" onClick={handleBulkReject} className="bg-red-600 hover:bg-red-700 border-none text-white h-8">
                 <Trash2 className="w-4 h-4 mr-1"/> Reject Selected
               </Button>
             </div>
          </div>
        )}

        {/* Top Controls */}
        <div className={`flex flex-col xl:flex-row gap-4 justify-between items-center mb-6 ${selectedIds.length > 0 ? 'mt-12' : ''}`}>
           <div className="relative w-full xl:w-auto flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                 placeholder="Search by name or email..." 
                 className="pl-9 w-full xl:w-[350px]"
                 value={searchQuery}
                 onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
           
           <div className="flex items-center gap-4 w-full xl:w-auto justify-end">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">Rows:</span>
                <Select value={String(itemsPerPage)} onValueChange={(v) => { setItemsPerPage(Number(v)); setCurrentPage(1); }}>
                    <SelectTrigger className="w-[70px] h-8">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="30">30</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                </Select>
              </div>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold whitespace-nowrap">
                {rawUsers.length} PENDING
              </span>
           </div>
        </div>

        {/* Table - Robust Layout (50% for Name+Email) */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="py-3 px-4 w-[50px]">
                   <Checkbox 
                     checked={paginatedData.length > 0 && paginatedData.every(u => selectedIds.includes(u.id))}
                     onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                   />
                </th>
                
                {/* 25% Width for Name */}
                <th className="text-left py-3 px-4 text-sm font-semibold text-secondary w-1/4">Name</th>

                {/* 25% Width for Email */}
                <th className="text-left py-3 px-4 text-sm font-semibold text-secondary w-1/4">Email</th>
                
                {/* Role with Dropdown */}
                <th className="text-left py-3 px-4 text-sm font-semibold text-secondary w-[15%]">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="sm" className="-ml-3 h-8 hover:bg-muted/50 data-[state=open]:bg-muted/50 font-semibold">
                            Role 
                            <Filter className={`ml-2 h-3 w-3 ${roleFilter !== 'ALL' ? 'text-primary fill-primary' : ''}`} />
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="bg-white">
                         <DropdownMenuItem onClick={() => setRoleFilter('ALL')}>
                            {roleFilter === 'ALL' && <Check className="mr-2 h-4 w-4" />} All
                         </DropdownMenuItem>
                         <DropdownMenuSeparator />
                         <DropdownMenuItem onClick={() => setRoleFilter('STUDENT')}>
                            {roleFilter === 'STUDENT' && <Check className="mr-2 h-4 w-4" />} Student
                         </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => setRoleFilter('LIBRARIAN')}>
                            {roleFilter === 'LIBRARIAN' && <Check className="mr-2 h-4 w-4" />} Librarian
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                </th>

                {/* Date with Dropdown */}
                <th className="text-left py-3 px-4 text-sm font-semibold text-secondary w-[15%]">
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                         <Button variant="ghost" size="sm" className="-ml-3 h-8 hover:bg-muted/50 data-[state=open]:bg-muted/50 font-semibold">
                            Requested 
                            <ListFilter className="ml-2 h-3 w-3" />
                         </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="bg-white">
                         <DropdownMenuItem onClick={() => setDateSort('newest')}>
                            {dateSort === 'newest' && <Check className="mr-2 h-4 w-4" />} Newest First
                         </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => setDateSort('oldest')}>
                            {dateSort === 'oldest' && <Check className="mr-2 h-4 w-4" />} Oldest First
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                </th>

                <th className="text-right py-3 px-4 text-sm font-semibold text-secondary w-auto">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((user) => (
                <tr key={user.id} className={`border-b border-border/50 hover:bg-card/50 transition-colors ${selectedIds.includes(user.id) ? 'bg-primary/5' : ''}`}>
                  <td className="py-3 px-4">
                    <Checkbox 
                      checked={selectedIds.includes(user.id)}
                      onCheckedChange={(checked) => handleSelectOne(user.id, checked as boolean)}
                    />
                  </td>
                  <td className="py-3 px-4 text-foreground font-medium truncate max-w-[200px]" title={user.name}>
                    {user.name}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground truncate max-w-[250px]" title={user.email}>
                    {user.email}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        user.role === 'LIBRARIAN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                        {user.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground text-sm">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Just now'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 h-8 text-xs" onClick={() => handleApprove(user)}>
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive border-destructive hover:bg-destructive hover:text-white h-8 text-xs" onClick={() => handleReject(user)}>
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                  <tr>
                      <td colSpan={6} className="text-center py-12 text-muted-foreground bg-gray-50/50">
                          <CheckCircle className="w-8 h-8 text-green-500/20 mx-auto mb-2" />
                          No pending registrations found.
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="w-4 h-4"/> Previous
                    </Button>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Next <ChevronRight className="w-4 h-4"/>
                    </Button>
                </div>
            </div>
        )}
      </div>

      {/* Approve Modal */}
      <Dialog open={approveModal} onOpenChange={setApproveModal}>
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-secondary">Approve Registration</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Approve <strong>{selectedStudent?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveModal(false)}>Cancel</Button>
            <Button className="btn-gold" onClick={confirmApprove}>Confirm Approval</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Reject Modal */}
      <Dialog open={rejectModal} onOpenChange={setRejectModal}>
        <DialogContent className="bg-white">
          <DialogHeader>
             <DialogTitle className="text-destructive">Reject Registration</DialogTitle>
             <DialogDescription>Reject {selectedStudent?.name}?</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Label>Reason (Optional)</Label>
            <Textarea
              placeholder="Reason..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
             <Button variant="outline" onClick={() => setRejectModal(false)}>Cancel</Button>
             <Button variant="destructive" onClick={confirmReject}>Confirm Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </DashboardLayout>
  );
};

export default AdminRegistrations;