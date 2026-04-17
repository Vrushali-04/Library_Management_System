import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Book as BookIcon, BookPlus, Loader2, IndianRupee, CheckCircle, Clock, Crown, Lock } from "lucide-react";
import { toast } from "sonner";
import FilterBar from "@/components/books/FilterBar";
import GroupedBookList from "@/components/books/GroupedBookList";
import { useBookFilters } from "@/hooks/useBookFilters";
import { Book } from "@/types/book";
import { IssueBookModal } from "@/components/student/IssueBookModal";
import { BookRequestModal } from "@/components/student/BookRequestModal";
import { books as booksApi, loans as loansApi, bookRequests, profiles } from "@/lib/api"; 
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils"; 

const StudentSearch = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // User State
  const [activeCount, setActiveCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  
  // --- NEW STATE FOR MONTHLY LIMITS ---
  const [monthlyUsage, setMonthlyUsage] = useState(0);
  const [monthlyLimit, setMonthlyLimit] = useState(2); // Default to 2
  
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  
  const [myActiveBookIds, setMyActiveBookIds] = useState<Set<number>>(new Set());
  const [myPendingTitles, setMyPendingTitles] = useState<Set<string>>(new Set());

  const loadData = async () => {
    setIsLoading(true);
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) return;
      const user = JSON.parse(userStr);
      const userId = user.id || user.userId;

      // 1. Fetch Profile & Plan Details
      const myProfile = await profiles.getById(userId);
      setHasPremiumAccess(myProfile.hasPremiumAccess === true);
      
      // Set Monthly Limit from Profile (Backend should send this in PlanDTO)
      // Fallback: If premium=true use 5, else 2 (or whatever default you prefer)
      const limit = myProfile.maxBooksAllowed || (myProfile.hasPremiumAccess ? 5 : 2);
      setMonthlyLimit(limit);

      // 2. Fetch Books and History
      const [allBooks, myLoans, myRequests] = await Promise.all([
        booksApi.getAll(),
        loansApi.getMyHistory(userId),
        bookRequests.getMyRequests(userId),
      ]);
      
      const mappedBooks = allBooks.map((b: any) => ({
        ...b,
        id: b.bookId, 
        category: b.genre || "Technology",
        issuedCopies: b.issuedCopies || 0,
        totalCopies: b.totalCopies || 1,
        available: (b.totalCopies || 1) - (b.issuedCopies || 0),
        isPremium: b.isPremium || b.premium || false
      }));
      setBooks(mappedBooks);

      // 3. Track Active/Pending & Monthly Usage
      const activeIds = new Set<number>();
      let activeCnt = 0;
      let monthlyCnt = 0;
      
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      myLoans.forEach((loan: any) => {
        // Active Count
        if (loan.active) {
            activeIds.add(loan.book.bookId);
            activeCnt++;
        }
        
        // Monthly Usage Count
        const issueDate = new Date(loan.issueDate);
        if (issueDate.getMonth() === currentMonth && issueDate.getFullYear() === currentYear) {
            monthlyCnt++;
        }
      });

      setMyActiveBookIds(activeIds);
      setActiveCount(activeCnt);
      setMonthlyUsage(monthlyCnt); // Set the calculated usage

      const pendingSet = new Set<string>();
      let pendingCnt = 0;
      myRequests.forEach((req: any) => {
        if (req.status === 'PENDING') {
            pendingSet.add(req.title.toLowerCase().trim());
            pendingCnt++;
        }
      });
      setMyPendingTitles(pendingSet);
      setPendingCount(pendingCnt);

    } catch (error) {
      console.error(error);
      toast.error("Failed to load library data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const { filters, setFilters, filteredBooks, totalResults } = useBookFilters(books);
  
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const handleRequestNewBook = () => { setSelectedBook(null); setRequestModalOpen(true); };

  const handleJoinWaitlist = (book: Book) => {
    if ((activeCount + pendingCount) >= 3) { // Hardcoded 3 active limit for frontend check
        Swal.fire({ title: "Active Limit Reached", text: "You can only have 3 active books/requests at a time.", icon: "warning", confirmButtonColor: "#A77B28" });
        return;
    }
    setSelectedBook(book);
    setRequestModalOpen(true);
  };

  const handleIssue = (book: Book) => {
    // 1. Check Active Limit (Hardcoded 3 based on your requirement)
    // Note: Backend enforces this strictly, frontend is for UX
    const maxActive = hasPremiumAccess ? 3 : 2; // Or strictly 3 if you prefer
    if ((activeCount + pendingCount) >= maxActive) {
        Swal.fire({ 
            title: "Active Limit Reached", 
            text: `You have ${activeCount} active books. Please return one to borrow more.`, 
            icon: "warning", 
            confirmButtonColor: "#A77B28" 
        });
        return; 
    }

    // 2. Check Monthly Limit (Dynamic)
    if (monthlyUsage >= monthlyLimit) {
        Swal.fire({ 
            title: "Monthly Quota Reached", 
            text: `You have used your quota of ${monthlyLimit} books for this month. Upgrade plan to increase limit.`, 
            icon: "error", 
            confirmButtonColor: "#d33" 
        });
        return;
    }

    setSelectedBook(book);
    setIssueModalOpen(true);
  };

  const submitToBackend = async (requestData: any, isMissingBookRequest: boolean) => {
      const userStr = localStorage.getItem("user");
      if (!userStr) return false;
      const user = JSON.parse(userStr);
      const payload = { 
          title: requestData.bookTitle || requestData.title,
          author: requestData.author,
          price: requestData.price,
          genre: requestData.category || requestData.genre,
          publisher: requestData.publisher,
          isbn: requestData.isbn,
          notes: requestData.notes,
          urgency: requestData.urgency || "Normal",
          studentId: user.id || user.userId 
      };
      try {
          if (isMissingBookRequest) await loansApi.requestMissingBook(payload); 
          else await loansApi.requestBook(payload);
          return true;
      } catch (error: any) {
          const msg = error.response?.data?.message || error.response?.data?.error || "Request failed";
          Swal.fire('Request Failed', msg, 'error');
          return false;
      }
  };

  const confirmIssue = async () => {
    if (!selectedBook) return;
    const success = await submitToBackend({
        title: selectedBook.title,
        author: selectedBook.author,
        price: selectedBook.price,
        genre: selectedBook.category,
        publisher: selectedBook.publisher,
        isbn: selectedBook.isbn,
        notes: "Direct Request"
    }, false);
    
    if (success) {
        Swal.fire({ title: 'Request Sent!', icon: 'success', confirmButtonColor: '#A77B28' });
        setIssueModalOpen(false);
        // Optimistic update
        setMyPendingTitles(prev => new Set(prev).add(selectedBook.title.toLowerCase().trim()));
        setPendingCount(prev => prev + 1);
        loadData(); // Reload to get fresh monthly counts
    }
  };

  const handleSubmitRequest = async (formData: any) => {
    const isMissingBook = selectedBook === null;
    const success = await submitToBackend(formData, isMissingBook);
    if (success) {
        Swal.fire({ title: 'Request Submitted!', icon: 'success', confirmButtonColor: '#A77B28' });
        setRequestModalOpen(false);
        loadData();
    }
  };

  // --- RENDER CARD ---
  const renderBookCard = (book: Book) => {
    const isIssued = myActiveBookIds.has(book.id);
    const isPending = myPendingTitles.has(book.title.toLowerCase().trim());
    const isLocked = book.isPremium && !hasPremiumAccess;
    
    return (
        <div key={book.id} className={cn(
            "rounded-xl p-4 transition-all duration-300 relative overflow-hidden group",
            book.isPremium 
                ? "border-2 border-amber-300 bg-gradient-to-b from-amber-50/50 to-white hover:shadow-gold/20" 
                : "border border-border/50 bg-card hover:shadow-elegant"
        )}>
        
        {book.isPremium && (
            <div className="absolute top-0 right-0 z-10 bg-amber-400 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm flex items-center gap-1">
                <Crown className="w-3 h-3 fill-white" /> PREMIUM
            </div>
        )}

        <div className="flex gap-4">
            <div className={cn("w-20 h-28 rounded bg-primary/5 flex items-center justify-center flex-shrink-0 border relative", book.isPremium && "bg-amber-100/50 border-amber-200")}>
                {book.isPremium ? <Crown className="w-10 h-10 text-amber-500 opacity-50" /> : <BookIcon className="w-10 h-10 text-primary/30" />}
                
                {isLocked && (
                     <div className="absolute inset-0 bg-black/5 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
                        <Lock className="w-8 h-8 text-slate-600 drop-shadow-md" />
                     </div>
                )}
            </div>
            
            <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                <div>
                    <h4 className={cn("font-bold line-clamp-2 text-lg", book.isPremium ? "text-amber-900" : "text-secondary")}>{book.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{book.author}</p>
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm font-medium text-muted-foreground">
                    <IndianRupee className="w-3 h-3"/> {book.price}
                </div>
            </div>
        </div>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-dashed border-slate-200">
            <span className="text-xs text-muted-foreground ml-2">
                ({book.available}/{book.totalCopies})
            </span>

            {/* BUTTON LOGIC */}
            {isIssued ? (
                <Button size="sm" variant="outline" disabled className="h-9 px-4 text-xs bg-green-50 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1.5"/> Issued</Button>
            ) : isPending ? (
                <Button size="sm" variant="outline" disabled className="h-9 px-4 text-xs bg-amber-50 text-amber-700 border-amber-200"><Clock className="w-3 h-3 mr-1.5"/> Pending</Button>
            ) : book.available > 0 ? (
                <Button 
                    size="sm" 
                    className={cn("h-9 px-4 text-xs", book.isPremium ? "btn-gold shadow-md" : "bg-primary text-white")} 
                    onClick={() => handleIssue(book)}
                >
                    <BookPlus className="w-3.5 h-3.5 mr-1.5" /> Issue Book
                </Button>
            ) : (
                <Button size="sm" variant="outline" className="h-9 px-4 text-xs border-primary/30 text-primary" onClick={() => handleJoinWaitlist(book)}>
                    Join Waitlist
                </Button>
            )}
        </div>
        </div>
    );
  };

  const renderGroupedBookRow = (book: Book) => (
    <div key={book.id} className="p-2">
      {renderBookCard(book)} 
    </div>
  );

  return (
    <DashboardLayout role="student">
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Search Library</h2>
          <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-sm">
             <div className="flex items-center gap-2">
                 <span>Status:</span>
                 {hasPremiumAccess ? <span className="text-amber-600 font-bold flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200"><Crown className="w-3 h-3"/> Premium</span> : <span className="text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">Standard</span>}
             </div>
             <div className="h-4 w-[1px] bg-slate-300"></div>
             <div>
                 Usage: <span className="font-bold text-secondary">{monthlyUsage}</span>/{monthlyLimit} (Month)
             </div>
          </div>
        </div>
        <Button onClick={handleRequestNewBook} className="btn-gold"><BookPlus className="w-4 h-4 mr-2" /> Request New Book</Button>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        <div className="mb-6"><FilterBar filters={filters} onFiltersChange={setFilters} showExport={false} totalResults={totalResults} /></div>
        {isLoading ? (<div className="text-center py-12 text-muted-foreground"><Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" /> Loading books...</div>) : 
         filters.groupByCategory ? (<GroupedBookList books={filteredBooks} renderBookRow={renderGroupedBookRow} renderBookCard={renderBookCard} viewMode="grid" />) : 
         (<>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filteredBooks.map(renderBookCard)}</div>
            {filteredBooks.length === 0 && (<div className="text-center py-12"><BookIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" /><p className="text-muted-foreground">No books found matching your search.</p></div>)}
          </>)
        }
      </div>

      <IssueBookModal 
        open={issueModalOpen} 
        onOpenChange={setIssueModalOpen} 
        book={selectedBook} 
        onConfirm={confirmIssue} 
        isLoading={false} 
        hasPremiumAccess={hasPremiumAccess} 
      />
      <BookRequestModal open={requestModalOpen} onOpenChange={setRequestModalOpen} onSubmit={handleSubmitRequest} isLoading={false} prefillBook={selectedBook ? { title: selectedBook.title, author: selectedBook.author } : undefined} />
    </DashboardLayout>
  );
};

export default StudentSearch;