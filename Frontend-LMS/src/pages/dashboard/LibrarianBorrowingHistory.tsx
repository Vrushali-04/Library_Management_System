import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { FileText, Loader2, User, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { loans as loansApi } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const LibrarianBorrowingHistory = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await loansApi.getAllReturned();
        const sorted = data.sort((a:any, b:any) => new Date(b.returnDate).getTime() - new Date(a.returnDate).getTime());
        setHistory(sorted);
      } catch (error) {
        toast.error("Could not fetch history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Pagination Logic
  const totalPages = Math.ceil(history.length / itemsPerPage);
  const paginatedHistory = history.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Return History
        </h2>
        <p className="text-muted-foreground">Global log of all returned books and collected fines.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>
        ) : (
            <>
                <div className="overflow-x-auto rounded-md border border-border/50">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow className="h-10">
                                <TableHead className="w-[30%] pl-6 font-bold text-slate-700">Book Title</TableHead>
                                <TableHead className="w-[20%] font-bold text-slate-700">Student</TableHead>
                                <TableHead className="w-[15%] font-bold text-slate-700">Returned On</TableHead>
                                <TableHead className="w-[15%] font-bold text-slate-700">Fine Status</TableHead>
                                <TableHead className="text-right w-[15%] pr-6 font-bold text-slate-700">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedHistory.map((item) => (
                                <TableRow key={item.id} className="hover:bg-muted/30 transition-colors border-b last:border-0">
                                    <TableCell className="pl-6 font-medium text-secondary text-base">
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
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">{item.returnDate}</TableCell>
                                    <TableCell>
                                        {item.fine > 0 ? (
                                            item.finePaid 
                                                ? <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold border border-green-100">Paid</span>
                                                : <span className="text-[10px] bg-red-50 text-red-700 px-2 py-0.5 rounded font-bold border border-red-100">Unpaid</span>
                                        ) : (
                                            <span className="text-[10px] text-slate-400 font-medium">No Fine</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right font-mono font-bold text-slate-700 text-sm pr-6">
                                        {item.fine > 0 ? `₹${item.fine}` : '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {paginatedHistory.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                        <div className="flex flex-col items-center gap-2 opacity-60">
                                            <BookOpen className="w-8 h-8 text-slate-300" />
                                            <p>No history records found.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {history.length > 0 && (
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

export default LibrarianBorrowingHistory;