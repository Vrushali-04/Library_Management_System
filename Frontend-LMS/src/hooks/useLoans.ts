import { useState, useEffect, useCallback } from 'react';
import { Loan, BookRequest } from '@/types/loan';
import { toast } from 'sonner';
import { loans as loansApi } from '@/lib/api';

export function useLoans() {
  const [loans, setLoans] = useState<Loan[]>([]); // Active loans
  const [history, setHistory] = useState<Loan[]>([]); // Returned loans
  const [isLoading, setIsLoading] = useState(true);

  // Helper to get the logged-in user ID
  const getUserId = () => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      // Ensure backend login response included 'id' or 'userId'
      return user.id || user.userId; 
    } catch (e) {
      return null;
    }
  };

  const fetchLoans = useCallback(async () => {
    const userId = getUserId();
    if (!userId) {
      console.warn("No user ID found in session");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      // Call Backend: GET /api/members/{id}/history
      const data = await loansApi.getMyHistory(userId);
      
      // Map Backend Data (Issue entity) to Frontend Type (Loan interface)
      const mappedLoans: Loan[] = data.map((issue: any) => ({
        id: String(issue.id),
        bookId: issue.book.bookId,
        studentId: String(userId),
        studentName: "Me", // Backend might not send student name in Issue object
        bookTitle: issue.book.title,
        bookAuthor: issue.book.author,
        issueDate: issue.issueDate,
        dueDate: issue.dueDate,
        returnDate: issue.returnDate,
        // Calculate status based on active flag and dates
        status: issue.active 
          ? (new Date(issue.dueDate) < new Date() ? 'overdue' : 'active') 
          : 'returned',
        fine: issue.fine
      }));

      // Separate Active vs Returned
      setLoans(mappedLoans.filter(l => l.status === 'active' || l.status === 'overdue' || l.status === 'due-soon'));
      setHistory(mappedLoans.filter(l => l.status === 'returned' || l.status === 'returned-late'));

    } catch (error) {
      console.error("Failed to fetch loans", error);
      toast.error("Could not load borrowing history");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  // Actions
  const returnBook = async (loanId: string) => {
    try {
      setIsLoading(true);
      // Call Backend: POST /api/returns
      await loansApi.return(Number(loanId));
      toast.success("Book returned successfully");
      await fetchLoans(); // Refresh the list
      return { success: true };
    } catch (error) {
      console.error(error);
      toast.error("Failed to return book");
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  // Student Request New Book (Not "Issue" existing book)
  const submitRequest = async (requestData: any) => {
    const userId = getUserId();
    if (!userId) return { success: false };

    try {
      await loansApi.requestBook({
        ...requestData,
        studentId: userId
      });
      return { success: true };
    } catch (error) {
      toast.error("Request failed");
      return { success: false };
    }
  };

  return {
    loans,     // Active
    history,   // Returned
    requests: [], // You can implement fetchPendingRequests later if needed
    isLoading,
    returnBook,
    submitRequest,
    issueBook: async () => { 
        toast.error("Students cannot issue books directly. Please ask a Librarian."); 
        return { success: false }; 
    },
    refresh: fetchLoans
  };
}