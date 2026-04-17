import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookPlus, CheckCircle, XCircle, Loader2, User, ChevronLeft, ChevronRight, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { bookRequests } from "@/lib/api";

const LibrarianIssue = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Selection State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const fetchRequests = async () => {
    try {
      const data = await bookRequests.getPending();
      setRequests(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // --- PAGINATION LOGIC ---
  const totalPages = Math.ceil(requests.length / itemsPerPage);
  const paginatedRequests = requests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- SELECTION LOGIC ---
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = paginatedRequests.map(r => r.requestId);
      const newSelected = Array.from(new Set([...selectedIds, ...ids]));
      setSelectedIds(newSelected);
    } else {
      const pageIds = new Set(paginatedRequests.map(r => r.requestId));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  const isAllSelected = paginatedRequests.length > 0 && paginatedRequests.every(r => selectedIds.includes(r.requestId));

  // --- SINGLE ACTIONS ---
  const handleApprove = async (id: number) => {
    try {
      await bookRequests.approve(id);
      
      Swal.fire({
          icon: 'success',
          title: 'Issued!',
          text: 'Request approved and book issued successfully.',
          confirmButtonColor: '#A77B28'
      });
      
      setRequests(prev => prev.filter((req: any) => req.requestId !== id));
      setSelectedIds(prev => prev.filter(sid => sid !== id));
    } catch (error: any) {
      Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: error.response?.data?.message || "Check limits or inventory.",
          confirmButtonColor: '#d33'
      });
    }
  };

  const handleReject = async (id: number) => {
    const result = await Swal.fire({
        title: 'Reject Request?',
        text: "Are you sure you want to reject this issue request?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, reject it'
    });

    if (result.isConfirmed) {
        try {
            await bookRequests.reject(id);
            Swal.fire('Rejected!', 'The request has been rejected.', 'success');
            setRequests(prev => prev.filter((req: any) => req.requestId !== id));
            setSelectedIds(prev => prev.filter(sid => sid !== id));
        } catch (error) {
            Swal.fire('Error', 'Failed to reject request', 'error');
        }
    }
  };

  // --- BULK ACTIONS ---
  const handleBulkApprove = async () => {
      const result = await Swal.fire({
          title: `Approve ${selectedIds.length} Requests?`,
          text: "This will attempt to issue books for all selected students.",
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#16a34a', // Green
          confirmButtonText: 'Yes, Approve All'
      });

      if (result.isConfirmed) {
          Swal.showLoading();
          try {
              // Sequentially or Parallel approve
              // Using Promise.allSettled to handle partial failures
              const results = await Promise.allSettled(selectedIds.map(id => bookRequests.approve(id)));
              
              const successes = results.filter(r => r.status === 'fulfilled').length;
              const failures = results.filter(r => r.status === 'rejected').length;

              if (failures === 0) {
                  Swal.fire('Success!', `All ${successes} requests approved.`, 'success');
              } else {
                  Swal.fire('Partial Success', `${successes} approved, ${failures} failed (Check limits/stock).`, 'warning');
              }
              
              // Reload to sync state
              fetchRequests();
              setSelectedIds([]);
          } catch (error) {
              Swal.fire('Error', 'Bulk action failed.', 'error');
          }
      }
  };

  const handleBulkReject = async () => {
      const result = await Swal.fire({
          title: `Reject ${selectedIds.length} Requests?`,
          text: "This cannot be undone.",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          confirmButtonText: 'Yes, Reject All'
      });

      if (result.isConfirmed) {
          try {
              await Promise.all(selectedIds.map(id => bookRequests.reject(id)));
              setRequests(prev => prev.filter(r => !selectedIds.includes(r.requestId)));
              setSelectedIds([]);
              Swal.fire('Rejected!', 'Selected requests have been rejected.', 'success');
          } catch (error) {
              Swal.fire('Error', 'Failed to reject some requests.', 'error');
          }
      }
  };

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
          <BookPlus className="w-6 h-6 text-primary" />
          Issue Requests
        </h2>
        <p className="text-muted-foreground">Review and process book issue requests from students.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        
        {/* Actions Bar */}
        {selectedIds.length > 0 && (
             <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{selectedIds.length} selected</span>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" onClick={handleBulkApprove} className="bg-green-600 hover:bg-green-700 text-white h-8">
                        <CheckCircle className="w-4 h-4 mr-1.5"/> Approve Selected
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleBulkReject} className="text-destructive border-destructive hover:bg-destructive/10 h-8">
                        <XCircle className="w-4 h-4 mr-1.5"/> Reject Selected
                    </Button>
                </div>
             </div>
        )}

        {loading ? (
           <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
           </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-md border border-border/50">
                <Table>
                <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="w-[50px] pl-4">
                        <Checkbox 
                            checked={isAllSelected}
                            onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                        />
                    </TableHead>
                    <TableHead className="w-[30%] font-bold text-slate-700">Book Details</TableHead>
                    <TableHead className="w-[25%] font-bold text-slate-700">Requested By</TableHead>
                    <TableHead className="w-[15%] font-bold text-slate-700">Date</TableHead>
                    <TableHead className="text-right w-[20%] pr-6 font-bold text-slate-700">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {paginatedRequests.map((req) => (
                    <TableRow key={req.requestId} className={`hover:bg-muted/30 transition-colors ${selectedIds.includes(req.requestId) ? 'bg-primary/5' : ''}`}>
                        <TableCell className="pl-4">
                             <Checkbox 
                                checked={selectedIds.includes(req.requestId)}
                                onCheckedChange={(checked) => handleSelectOne(req.requestId, checked as boolean)}
                             />
                        </TableCell>
                        {/* Book Title */}
                        <TableCell className="font-medium text-secondary text-base">
                            {req.title || req.bookTitle || "Untitled"}
                            <span className="block text-xs text-muted-foreground font-normal mt-0.5">{req.author || "Unknown Author"}</span>
                        </TableCell>

                        {/* Requested By */}
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600 font-bold text-xs border border-slate-200">
                                    {req.studentName ? req.studentName.charAt(0).toUpperCase() : <User className="w-4 h-4"/>}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold text-secondary">
                                        {req.studentName || "Student"}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        ID: {req.studentId}
                                    </span>
                                </div>
                            </div>
                        </TableCell>

                        {/* Date */}
                        <TableCell className="text-muted-foreground text-sm">
                            {new Date(req.createdAt).toLocaleDateString()}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                            <Button 
                            size="sm" 
                            className="bg-green-600 hover:bg-green-700 text-white shadow-sm h-8 px-3"
                            onClick={() => handleApprove(req.requestId)}
                            >
                            <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                            Approve
                            </Button>
                            <Button 
                            size="sm" 
                            variant="outline"
                            className="text-destructive border-destructive hover:bg-destructive/10 h-8 px-3"
                            onClick={() => handleReject(req.requestId)}
                            >
                            <XCircle className="w-3.5 h-3.5 mr-1.5" />
                            Reject
                            </Button>
                        </div>
                        </TableCell>
                    </TableRow>
                    ))}
                    
                    {requests.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                <div className="flex flex-col items-center gap-2 opacity-60">
                                    <BookPlus className="w-8 h-8 text-slate-300" />
                                    <p>No pending issue requests found.</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            {requests.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Rows per page:</span>
                        <Select 
                            value={String(itemsPerPage)} 
                            onValueChange={(val) => { setItemsPerPage(Number(val)); setCurrentPage(1); }}
                        >
                            <SelectTrigger className="w-[70px] h-8">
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
                        >
                            <ChevronLeft className="w-4 h-4 mr-1"/> Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                        >
                            Next <ChevronRight className="w-4 h-4 ml-1"/>
                        </Button>
                    </div>
                </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LibrarianIssue;