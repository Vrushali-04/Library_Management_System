import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AlertTriangle, Clock, IndianRupee, Loader2, User, ChevronLeft, ChevronRight, CheckSquare, Send } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { loans as loansApi } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Swal from "sweetalert2";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const LibrarianOverdue = () => {
  const [loading, setLoading] = useState(true);
  const [overdueItems, setOverdueItems] = useState<any[]>([]);
  
  // Pagination & Selection
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchOverdue = async () => {
      try {
        const data = await loansApi.getAllOverdue();
        const now = new Date();
        const processed = data.map((issue: any) => {
            const due = new Date(issue.dueDate);
            const diffTime = Math.abs(now.getTime() - due.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            const price = issue.book.price || 100;
            return {
                ...issue,
                daysOverdue: diffDays,
                estFine: diffDays * (price * 0.10)
            };
        });
        setOverdueItems(processed);
        setSelectedIds([]);
      } catch (error) {
        toast.error("Failed to load overdue items");
      } finally {
        setLoading(false);
      }
    };
    fetchOverdue();
  }, []);

  const totalEstimatedFine = overdueItems.reduce((sum, item) => sum + item.estFine, 0);

  // Pagination Logic
  const totalPages = Math.ceil(overdueItems.length / itemsPerPage);
  const paginatedItems = overdueItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Selection Logic
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const ids = paginatedItems.map(i => i.id);
      setSelectedIds(Array.from(new Set([...selectedIds, ...ids])));
    } else {
      const pageIds = new Set(paginatedItems.map(i => i.id));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) setSelectedIds(prev => [...prev, id]);
    else setSelectedIds(prev => prev.filter(sid => sid !== id));
  };
  
  const isAllSelected = paginatedItems.length > 0 && paginatedItems.every(i => selectedIds.includes(i.id));

  // Bulk Action (Mock)
  const handleSendReminders = () => {
      Swal.fire({
          title: `Remind ${selectedIds.length} Students?`,
          text: "This will send an email reminder to return books.",
          icon: 'info',
          showCancelButton: true,
          confirmButtonColor: '#A77B28',
          confirmButtonText: 'Yes, Send Emails'
      }).then((result) => {
          if (result.isConfirmed) {
              // In a real app, call API here. For now:
              Swal.fire('Sent!', 'Reminders have been queued.', 'success');
              setSelectedIds([]);
          }
      });
  };

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
            <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            Overdue Monitor
            </h2>
            <p className="text-muted-foreground">List of all pending books that have crossed their due date.</p>
        </div>
        <div className="bg-amber-50 px-4 py-2 rounded-lg border border-amber-200 text-amber-700 flex items-center gap-3">
             <span className="text-xs font-bold uppercase tracking-wider">Total Est. Fine</span>
             <span className="text-xl font-bold flex items-center"><IndianRupee className="w-4 h-4"/>{totalEstimatedFine.toFixed(2)}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        
        {/* Bulk Action */}
        {selectedIds.length > 0 && (
             <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{selectedIds.length} selected</span>
                </div>
                <Button size="sm" onClick={handleSendReminders} className="bg-blue-600 hover:bg-blue-700 text-white h-8">
                    <Send className="w-3 h-3 mr-1.5"/> Send Reminders
                </Button>
             </div>
        )}

        {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>
        ) : (
            <>
                <div className="overflow-x-auto rounded-md border border-border/50">
                    <Table>
                        <TableHeader className="bg-slate-50">
                        <TableRow className="h-10">
                            <TableHead className="w-[50px] pl-4">
                                <Checkbox checked={isAllSelected} onCheckedChange={(c) => handleSelectAll(c as boolean)} />
                            </TableHead>
                            <TableHead className="w-[30%] font-bold text-slate-700">Book Title</TableHead>
                            <TableHead className="w-[20%] font-bold text-slate-700">Student</TableHead>
                            <TableHead className="w-[15%] font-bold text-slate-700">Due Date</TableHead>
                            <TableHead className="w-[15%] font-bold text-slate-700">Late By</TableHead>
                            <TableHead className="text-right w-[15%] pr-6 font-bold text-slate-700">Est. Fine</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {paginatedItems.map((item) => (
                            <TableRow key={item.id} className={`hover:bg-destructive/5 transition-colors ${selectedIds.includes(item.id) ? 'bg-destructive/5' : ''}`}>
                            <TableCell className="pl-4">
                                <Checkbox checked={selectedIds.includes(item.id)} onCheckedChange={(c) => handleSelectOne(item.id, c as boolean)} />
                            </TableCell>
                            <TableCell className="font-medium text-secondary text-base">
                                {item.book.title}
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600 font-bold text-xs border border-slate-200">
                                        {item.student?.name ? item.student.name.charAt(0).toUpperCase() : <User className="w-4 h-4"/>}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold text-secondary">
                                            {item.student?.name || "Unknown"}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground">ID: {item.student?.id}</span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">{item.dueDate}</TableCell>
                            <TableCell>
                                <span className="bg-red-50 text-red-700 px-2 py-1 rounded-full text-xs font-bold flex w-fit items-center gap-1 border border-red-100">
                                    <Clock className="w-3 h-3" /> {item.daysOverdue} days
                                </span>
                            </TableCell>
                            <TableCell className="text-right font-bold text-destructive text-base pr-6">
                                ₹{item.estFine.toFixed(2)}
                            </TableCell>
                            </TableRow>
                        ))}
                        {paginatedItems.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2 opacity-60">
                                        <Clock className="w-8 h-8 text-green-500" />
                                        <p>No overdue books.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {overdueItems.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Rows per page:</span>
                            <Select value={String(itemsPerPage)} onValueChange={(val) => { setItemsPerPage(Number(val)); setCurrentPage(1); }}>
                                <SelectTrigger className="w-[70px] h-8"><SelectValue /></SelectTrigger>
                                <SelectContent><SelectItem value="5">5</SelectItem><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem></SelectContent>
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
    </DashboardLayout>
  );
};

export default LibrarianOverdue;