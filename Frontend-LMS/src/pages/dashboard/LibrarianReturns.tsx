import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, RotateCcw, Loader2, IndianRupee, AlertCircle, BookOpen, User, ChevronLeft, ChevronRight, CheckSquare } from "lucide-react";
import { loans as loansApi } from "@/lib/api";

const LibrarianReturns = () => {
  const [loading, setLoading] = useState(true);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [filteredLoans, setFilteredLoans] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination & Selection
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Fine Modal State
  const [fineModalOpen, setFineModalOpen] = useState(false);
  const [fineDetails, setFineDetails] = useState({ amount: 0, bookTitle: "" });
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await loansApi.getAllActive();
      setActiveLoans(data);
      setFilteredLoans(data);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Failed to load active loans");
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  useEffect(() => {
    const lowerTerm = searchTerm.toLowerCase();
    const filtered = activeLoans.filter(loan => 
        loan.book.title.toLowerCase().includes(lowerTerm) ||
        (loan.student && loan.student.name.toLowerCase().includes(lowerTerm)) ||
        (loan.student && String(loan.student.id).includes(lowerTerm))
    );
    setFilteredLoans(filtered);
    setCurrentPage(1); 
  }, [searchTerm, activeLoans]);

  // Pagination Slicing
  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage);
  const paginatedLoans = filteredLoans.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Selection Logic
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = paginatedLoans.map(l => l.id);
      setSelectedIds(Array.from(new Set([...selectedIds, ...ids])));
    } else {
      const pageIds = new Set(paginatedLoans.map(l => l.id));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) setSelectedIds(prev => [...prev, id]);
    else setSelectedIds(prev => prev.filter(sid => sid !== id));
  };
  
  const isAllSelected = paginatedLoans.length > 0 && paginatedLoans.every(l => selectedIds.includes(l.id));

  // --- ACTIONS ---

  const initReturn = (issueId: number, loan: any) => {
      setSelectedIssueId(issueId);
      const now = new Date();
      const due = new Date(loan.dueDate);
      if (now > due) {
          const diffTime = Math.abs(now.getTime() - due.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          const price = loan.book.price || 100;
          const fine = diffDays * (price * 0.10);
          
          setFineDetails({ amount: fine, bookTitle: loan.book.title });
          setFineModalOpen(true);
      } else {
          handleReturn(issueId, false);
      }
  };

  const handleReturn = async (issueId: number, payFineNow: boolean) => {
    try {
        await loansApi.return(issueId, payFineNow);
        
        Swal.fire({
            icon: 'success',
            title: 'Returned!',
            text: 'Book returned successfully.',
            confirmButtonColor: '#A77B28'
        });
        
        setFineModalOpen(false);
        fetchData(); 
    } catch (error) {
        Swal.fire('Error', 'Failed to return book.', 'error');
    }
  };

  const handleBulkReturn = async () => {
      const result = await Swal.fire({
          title: `Return ${selectedIds.length} Books?`,
          text: "Any fines will be automatically added to student debts.",
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          confirmButtonText: 'Yes, Return All'
      });

      if (result.isConfirmed) {
          Swal.showLoading();
          try {
              // payFineNow = false (Add to debt) for bulk actions
              await Promise.all(selectedIds.map(id => loansApi.return(id, false)));
              
              Swal.fire('Success!', 'Selected books have been returned.', 'success');
              fetchData();
          } catch (error) {
              Swal.fire('Error', 'Some returns failed.', 'error');
              fetchData();
          }
      }
  };

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          Active Loans
        </h2>
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
            <p className="text-muted-foreground">Manage currently issued books and process returns.</p>
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                <Input 
                    placeholder="Search..." 
                    className="pl-9 h-9 text-sm bg-white"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        
        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{selectedIds.length} selected</span>
                </div>
                <Button size="sm" onClick={handleBulkReturn} className="bg-green-600 hover:bg-green-700 text-white h-8">
                    <RotateCcw className="w-4 h-4 mr-1.5"/> Return Selected
                </Button>
            </div>
        )}

        {loading ? (
           <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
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
                    <TableHead className="w-[30%] font-bold text-slate-700">Book Title</TableHead>
                    <TableHead className="w-[20%] font-bold text-slate-700">Student</TableHead>
                    <TableHead className="w-[15%] font-bold text-slate-700">Issue Date</TableHead>
                    <TableHead className="w-[15%] font-bold text-slate-700">Due Date</TableHead>
                    <TableHead className="text-right w-[15%] pr-6 font-bold text-slate-700">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedLoans.map((loan) => {
                    const isOverdue = new Date(loan.dueDate) < new Date();
                    return (
                      <TableRow key={loan.id} className={`hover:bg-muted/30 transition-colors ${selectedIds.includes(loan.id) ? 'bg-primary/5' : ''}`}>
                        <TableCell className="pl-4">
                             <Checkbox 
                                checked={selectedIds.includes(loan.id)}
                                onCheckedChange={(checked) => handleSelectOne(loan.id, checked as boolean)}
                             />
                        </TableCell>
                        <TableCell className="font-medium text-secondary text-base">
                          {loan.book.title}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600 font-bold text-xs border border-slate-200">
                                  {loan.student?.name ? loan.student.name.charAt(0).toUpperCase() : <User className="w-4 h-4"/>}
                              </div>
                              <div className="flex flex-col">
                                  <span className="text-sm font-semibold text-secondary">
                                      {loan.student?.name || "Unknown"}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground">ID: {loan.student?.id}</span>
                              </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{loan.issueDate}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${isOverdue ? "bg-red-50 text-red-700 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"}`}>
                              {loan.dueDate}
                          </span>
                          {isOverdue && (
                              <span className="ml-2 text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">LATE</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="text-destructive border-destructive hover:bg-destructive/10 h-8 px-3"
                            onClick={() => initReturn(loan.id, loan)}
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5"/>
                            Return
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredLoans.length === 0 && (
                      <TableRow>
                          <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                              <div className="flex flex-col items-center gap-2 opacity-60">
                                  <BookOpen className="w-8 h-8 text-slate-300" />
                                  <p>No active loans found.</p>
                              </div>
                          </TableCell>
                      </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            {filteredLoans.length > 0 && (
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
                        <span className="hidden sm:inline"> | Page {currentPage} of {totalPages}</span>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                            <ChevronLeft className="w-4 h-4 mr-1"/> Previous
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                            Next <ChevronRight className="w-4 h-4 ml-1"/>
                        </Button>
                    </div>
                </div>
            )}
          </>
        )}
      </div>

      {/* Fine Modal */}
      <Dialog open={fineModalOpen} onOpenChange={setFineModalOpen}>
        <DialogContent className="bg-white max-w-sm">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-5 w-5"/> Late Return Fine
                </DialogTitle>
                <DialogDescription>Overdue book. Collect payment now or add to debt?</DialogDescription>
            </DialogHeader>
            <div className="py-6 bg-red-50 rounded-xl text-center border-2 border-red-100 border-dashed">
                <p className="text-sm text-muted-foreground mb-2">Total Fine</p>
                <div className="flex items-center justify-center gap-1 text-3xl font-heading font-bold text-red-600">
                    <IndianRupee className="h-6 w-6" /> {fineDetails.amount.toFixed(2)}
                </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" onClick={() => selectedIssueId && handleReturn(selectedIssueId, false)} className="w-full">
                    Add to Debt
                </Button>
                <Button onClick={() => selectedIssueId && handleReturn(selectedIssueId, true)} className="w-full btn-gold">
                    Collect Cash
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default LibrarianReturns;