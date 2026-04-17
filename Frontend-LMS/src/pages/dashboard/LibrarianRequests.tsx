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
import { BookPlus, PlusCircle, Trash2, Loader2, User, ChevronLeft, ChevronRight, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { bookRequests, books as booksApi } from "@/lib/api";
import { Link } from "react-router-dom";

const LibrarianRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Selection State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingData, inventoryData] = await Promise.all([
        bookRequests.getPending(),
        booksApi.getAll()
      ]);

      const inventoryTitles = new Set(inventoryData.map((b: any) => b.title.toLowerCase().trim()));

      const newBookRequests = pendingData.filter((req: any) => {
        const reqTitle = (req.title || req.bookTitle || "").toLowerCase().trim();
        return !inventoryTitles.has(reqTitle);
      });

      setRequests(newBookRequests);
      setSelectedIds([]); // Clear selection on reload
    } catch (error) {
      console.error(error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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

  // --- ACTIONS ---

  const handleDismiss = async (id: number) => {
    const result = await Swal.fire({
        title: 'Dismiss Suggestion?',
        text: "This will remove the book suggestion.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, dismiss it'
    });

    if (result.isConfirmed) {
        try {
            await bookRequests.reject(id); 
            setRequests(prev => prev.filter((req: any) => req.requestId !== id));
            setSelectedIds(prev => prev.filter(sid => sid !== id));
            Swal.fire('Dismissed!', 'Suggestion removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Failed to dismiss suggestion.', 'error');
        }
    }
  };

  const handleBulkDismiss = async () => {
    const result = await Swal.fire({
        title: `Dismiss ${selectedIds.length} Suggestions?`,
        text: "This cannot be undone.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Yes, Dismiss All'
    });

    if (result.isConfirmed) {
        try {
            await Promise.all(selectedIds.map(id => bookRequests.reject(id)));
            setRequests(prev => prev.filter(r => !selectedIds.includes(r.requestId)));
            setSelectedIds([]);
            Swal.fire('Dismissed!', 'Selected suggestions removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Failed to dismiss some items.', 'error');
            fetchData();
        }
    }
  };

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
          <BookPlus className="w-6 h-6 text-primary" />
          New Book Suggestions
        </h2>
        <p className="text-muted-foreground">
            Requests for books that are <strong>not currently in the library inventory</strong>.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        
        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
             <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{selectedIds.length} selected</span>
                </div>
                <Button size="sm" variant="outline" onClick={handleBulkDismiss} className="text-destructive border-destructive hover:bg-destructive/10 h-8">
                    <Trash2 className="w-4 h-4 mr-1.5"/> Dismiss Selected
                </Button>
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
                    <TableHead className="w-[30%] font-bold text-slate-700">Suggested Book</TableHead>
                    <TableHead className="w-[20%] font-bold text-slate-700">Author</TableHead>
                    <TableHead className="w-[20%] font-bold text-slate-700">Suggested By</TableHead>
                    <TableHead className="text-right w-[25%] pr-6 font-bold text-slate-700">Actions</TableHead>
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
                        <TableCell>
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-secondary text-base">{req.title || req.bookTitle}</span>
                                <span className="text-xs text-muted-foreground uppercase tracking-wider">{req.genre || "General"}</span>
                            </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                            {req.author || "Unknown"}
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                                    {req.studentName ? req.studentName.charAt(0) : <User className="w-3 h-3"/>}
                                </div>
                                <span className="text-sm font-medium text-secondary">
                                    {req.studentName || "Student"}
                                </span>
                            </div>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                            {/* Action: Redirect to Add Book page */}
                            <Link to="/dashboard/librarian/books">
                                <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm h-8 px-3"
                                onClick={() => {
                                    toast.info(`Go to 'Add Book' and enter details for: ${req.title}`);
                                }}
                                >
                                <PlusCircle className="w-3 h-3 mr-1.5" />
                                Add to Inventory
                                </Button>
                            </Link>
                            
                            <Button 
                            size="sm" 
                            variant="outline"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 px-3"
                            onClick={() => handleDismiss(req.requestId)}
                            >
                            <Trash2 className="w-3 h-3 mr-1.5" />
                            Dismiss
                            </Button>
                        </div>
                        </TableCell>
                    </TableRow>
                    ))}
                    {requests.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center py-16 text-muted-foreground">
                                <div className="flex flex-col items-center gap-3 opacity-60">
                                    <BookPlus className="w-10 h-10 text-slate-300" />
                                    <p>No new book suggestions.</p>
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

export default LibrarianRequests;