import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BookOpen, AlertTriangle, Loader2, IndianRupee } from "lucide-react";
import { Loan, LIBRARY_SETTINGS } from "@/types/loan";

interface ReturnBookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loan: Loan | null;
  // Updated signature: simple void promise, or return the result object if your API returns it
  onConfirm: () => Promise<any>; 
  isLoading?: boolean;
}

export function ReturnBookModal({ 
  open, 
  onOpenChange, 
  loan, 
  onConfirm, 
  isLoading 
}: ReturnBookModalProps) {
  const [showFineModal, setShowFineModal] = useState(false);
  const [calculatedFine, setCalculatedFine] = useState(0);

  if (!loan) return null;

  // Simple client-side check to show a warning before the API call
  // The backend is the source of truth for the exact calculation
  const isOverdue = new Date() > new Date(loan.dueDate);

  const handleConfirm = async () => {
    // The backend return API should return the updated Issue object
    // allowing us to see if a fine was applied during the transaction
    const result = await onConfirm();
    
    // Check if the result has a fine attached (based on your Backend Issue model)
    if (result && result.fine > 0) {
      setCalculatedFine(result.fine);
      setShowFineModal(true);
    } else {
      onOpenChange(false);
    }
  };

  const handleCloseFineModal = () => {
    setShowFineModal(false);
    onOpenChange(false);
  };

  // --- 1. FINE RESULT MODAL (Shows AFTER return is processed) ---
  if (showFineModal) {
    return (
      <Dialog open={true} onOpenChange={handleCloseFineModal}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-secondary flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-destructive" />
              Fine Applied
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              The book was returned late. The system has calculated the following fine.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-destructive mb-1">
                {LIBRARY_SETTINGS.currency}{calculatedFine.toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">
                10% of book price per day
              </p>
            </div>
            
            <p className="text-sm text-muted-foreground mt-4 text-center">
              Please collect this amount or it will be added to the student's dues.
            </p>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              className="btn-gold flex-1" 
              onClick={handleCloseFineModal}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // --- 2. CONFIRMATION MODAL (Shows BEFORE return) ---
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-secondary flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Confirm Book Return
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            You are about to return this book to the library inventory.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-card rounded-lg p-4 mb-4 border border-border/50">
            <p className="font-medium text-secondary">{loan.bookTitle}</p>
            <p className="text-sm text-muted-foreground">{loan.bookAuthor}</p>
            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
              <span>Issued: {new Date(loan.issueDate).toLocaleDateString()}</span>
              <span>Due: {new Date(loan.dueDate).toLocaleDateString()}</span>
            </div>
          </div>
          
          {isOverdue && (
            <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-700">Book is Overdue</p>
                <p className="text-xs text-amber-600 mt-1">
                  The system will automatically calculate the fine (10% of price/day) upon confirmation.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button 
            className="btn-gold" 
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Confirm Return'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}