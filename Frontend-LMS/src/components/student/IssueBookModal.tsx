import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Book as BookIcon, Crown, Lock, ArrowUpCircle } from "lucide-react";
import { Book } from "@/types/book";
import { useNavigate } from "react-router-dom";

interface IssueBookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  book: Book | null;
  onConfirm: () => void;
  isLoading: boolean;
  hasPremiumAccess: boolean; // --- NEW PROP ---
}

export function IssueBookModal({ 
  open, 
  onOpenChange, 
  book, 
  onConfirm, 
  isLoading,
  hasPremiumAccess 
}: IssueBookModalProps) {
  
  const navigate = useNavigate();

  if (!book) return null;

  // Logic: Book is Premium AND User is NOT Premium
  const isLocked = book.isPremium && !hasPremiumAccess;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-secondary flex items-center gap-2">
            {isLocked ? <Lock className="w-5 h-5 text-amber-600"/> : <BookIcon className="w-5 h-5 text-primary"/>}
            {isLocked ? "Premium Access Required" : "Confirm Issue"}
          </DialogTitle>
          <DialogDescription>
            {isLocked 
              ? "This book is exclusive to premium members." 
              : "Please review the details below before confirming."}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className={`flex gap-4 p-4 rounded-lg border ${isLocked ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-100"}`}>
            <div className={`w-16 h-20 rounded flex items-center justify-center flex-shrink-0 ${isLocked ? "bg-amber-100" : "bg-white border"}`}>
               {book.isPremium ? <Crown className="w-8 h-8 text-amber-500" /> : <BookIcon className="w-8 h-8 text-slate-300" />}
            </div>
            <div>
              <h4 className="font-bold text-secondary line-clamp-2">{book.title}</h4>
              <p className="text-sm text-muted-foreground">{book.author}</p>
              {book.isPremium && (
                  <span className="inline-flex items-center gap-1 mt-1 text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold border border-amber-200">
                      <Crown className="w-3 h-3" /> PREMIUM TITLE
                  </span>
              )}
            </div>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span>Return By:</span>
              <span className="font-medium text-secondary flex items-center gap-1">
                <Calendar className="w-3 h-3" /> 7 Days from today
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
                <span>Late Fee:</span>
                <span className="font-medium text-destructive">10% of price / day</span>
            </div>
          </div>
          
          {/* Lock Message */}
          {isLocked && (
              <div className="text-xs text-amber-800 bg-amber-50 p-3 rounded border border-amber-100 flex items-start gap-2">
                  <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>
                      You are on a standard plan. To borrow this book, please upgrade your membership to Gold or Platinum.
                  </span>
              </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          
          {/* --- CONDITIONAL BUTTON LOGIC --- */}
          {isLocked ? (
              <Button 
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-0"
                onClick={() => {
                    onOpenChange(false);
                    navigate("/dashboard/student/membership");
                }}
              >
                <ArrowUpCircle className="w-4 h-4 mr-2" /> Upgrade Plan
              </Button>
          ) : (
              <Button className="btn-gold" onClick={onConfirm} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Confirm Issue
              </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}