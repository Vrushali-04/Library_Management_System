import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Book as BookIcon, Loader2, Calendar, Clock, CheckCircle, XCircle, RotateCcw, Trash2 } from "lucide-react"; 
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { useLoans } from "@/hooks/useLoans";
import { bookRequests, loans as loansApi } from "@/lib/api";

const StudentBooks = () => {
  const { loans, history, isLoading: loansLoading, refresh } = useLoans();
  const [requests, setRequests] = useState<any[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [actionId, setActionId] = useState<string | number | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      try {
        const data = await bookRequests.getMyRequests(user.id);
        setRequests(data);
      } catch (error) {
        console.error("Failed to load requests");
      } finally {
        setRequestsLoading(false);
      }
    }
  };

  // --- RETURN BOOK LOGIC ---
  const handleReturn = async (loanId: string) => {
    const result = await Swal.fire({
        title: 'Return Book?',
        text: "Are you sure you want to return this book?",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#A77B28',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Return'
    });

    if (!result.isConfirmed) return;
    
    setActionId(loanId);
    try {
        await loansApi.return(Number(loanId));
        Swal.fire('Returned!', 'Book returned successfully.', 'success');
        refresh(); 
    } catch (error) {
        toast.error("Failed to return book");
    } finally {
        setActionId(null);
    }
  };

  // --- CANCEL REQUEST LOGIC ---
  const handleCancelRequest = async (requestId: number) => {
    const result = await Swal.fire({
        title: 'Cancel Request?',
        text: "This will withdraw your request. You can request again later.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Cancel it'
    });

    if (!result.isConfirmed) return;

    setActionId(requestId);
    try {
        await bookRequests.cancel(requestId);
        
        Swal.fire({
            title: 'Cancelled!',
            text: 'Your request has been withdrawn.',
            icon: 'success',
            confirmButtonColor: '#A77B28'
        });

        // Refresh requests list locally to remove the item immediately
        setRequests(prev => prev.filter(r => r.requestId !== requestId));
        
    } catch (error: any) {
        const msg = error.response?.data?.error || "Failed to cancel request";
        Swal.fire('Error', msg, 'error');
    } finally {
        setActionId(null);
    }
  };

  // --- FILTER LOGIC ---
  const activeLoans = loans; 
  const pendingRequests = requests.filter(r => r.status === 'PENDING');
  const rejectedRequests = requests.filter(r => r.status === 'REJECTED');
  
  const combinedHistory = [
    ...history.map(h => ({ ...h, type: 'LOAN' })),
    ...rejectedRequests.map(r => ({ ...r, type: 'REQUEST' }))
  ].sort((a, b) => {
     const dateA = new Date(a.returnDate || a.createdAt).getTime();
     const dateB = new Date(b.returnDate || b.createdAt).getTime();
     return dateB - dateA;
  });

  return (
    <DashboardLayout role="student">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">My Books</h2>
        <p className="text-muted-foreground">Manage your active loans, requests, and history.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6">
        <Tabs defaultValue="active">
          <TabsList className="mb-6 grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="active">Active ({activeLoans.length})</TabsTrigger>
            <TabsTrigger value="requested">Requested ({pendingRequests.length})</TabsTrigger>
            <TabsTrigger value="history">History ({combinedHistory.length})</TabsTrigger>
          </TabsList>

          {/* === 1. ACTIVE LOANS === */}
          <TabsContent value="active">
             {loansLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
             ) : (
               <div className="space-y-4">
                 {activeLoans.map(loan => (
                   <div key={loan.id} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-sm transition-shadow bg-white">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center text-green-600 border border-green-100">
                            <BookIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-secondary">{loan.bookTitle}</h4>
                            <p className="text-sm text-muted-foreground">{loan.bookAuthor}</p>
                            <div className="flex gap-4 mt-2 text-xs font-medium">
                                <span className="text-primary flex items-center gap-1">
                                    <Calendar className="w-3 h-3"/> Issued: {loan.issueDate}
                                </span>
                                <span className={`${new Date(loan.dueDate) < new Date() ? "text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded" : "text-slate-500"} flex items-center gap-1`}>
                                    <Clock className="w-3 h-3"/> Due: {loan.dueDate}
                                </span>
                            </div>
                        </div>
                      </div>
                      
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        disabled={actionId === loan.id}
                        onClick={() => handleReturn(loan.id)}
                      >
                        {actionId === loan.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <RotateCcw className="w-4 h-4 mr-2"/>}
                        Return Book
                      </Button>
                   </div>
                 ))}
                 
                 {activeLoans.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground bg-slate-50 rounded-lg border border-dashed">
                        No active loans. Go to Search to request a book.
                    </div>
                 )}
               </div>
             )}
          </TabsContent>

          {/* === 2. REQUESTED (Pending Only) === */}
          <TabsContent value="requested">
             {requestsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
             ) : (
               <div className="space-y-4">
                 {pendingRequests.map((req: any) => (
                   <div key={req.requestId} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 border border-amber-100">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-secondary">{req.title}</h4>
                            <p className="text-sm text-muted-foreground">{req.author}</p>
                            <p className="text-xs text-muted-foreground mt-1">Requested on {new Date(req.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                          <span className="text-amber-600 flex items-center gap-1 bg-amber-50 px-3 py-1 rounded-full text-xs font-bold border border-amber-100">
                            <Clock className="w-3 h-3"/> Pending
                          </span>
                          
                          {/* CANCEL BUTTON */}
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                            disabled={actionId === req.requestId}
                            onClick={() => handleCancelRequest(req.requestId)}
                            title="Cancel Request"
                          >
                             {actionId === req.requestId ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4"/>}
                          </Button>
                      </div>
                   </div>
                 ))}
                 
                 {pendingRequests.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground bg-slate-50 rounded-lg border border-dashed">
                        No pending requests.
                    </div>
                 )}
               </div>
             )}
          </TabsContent>

          {/* === 3. HISTORY === */}
          <TabsContent value="history">
             <div className="space-y-4">
                 {combinedHistory.map((item: any, idx) => (
                   <div key={idx} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50 opacity-90">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.type === 'LOAN' ? 'bg-slate-200 text-slate-500' : 'bg-red-100 text-red-500'}`}>
                            {item.type === 'LOAN' ? <BookIcon className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-700">{item.bookTitle || item.title}</h4>
                            <p className="text-sm text-muted-foreground">{item.bookAuthor || item.author}</p>
                            
                            {item.type === 'LOAN' ? (
                                <p className="text-xs mt-1 text-green-600 font-medium flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3"/> Returned on {item.returnDate}
                                </p>
                            ) : (
                                <p className="text-xs mt-1 text-red-600 font-medium flex items-center gap-1">
                                    <XCircle className="w-3 h-3"/> Request Rejected
                                </p>
                            )}
                        </div>
                      </div>
                      
                      {item.type === 'LOAN' && item.fine > 0 && (
                          <div className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs font-bold border border-red-200">
                              Fine Paid: ₹{item.fine}
                          </div>
                      )}
                   </div>
                 ))}
                 
                 {combinedHistory.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground bg-slate-50 rounded-lg border border-dashed">
                        No history found.
                    </div>
                 )}
             </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default StudentBooks;