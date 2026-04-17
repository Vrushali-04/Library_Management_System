import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookPlus, Loader2, User, Mail, Book, FileText } from "lucide-react";
import { BOOK_CATEGORIES } from "@/types/book";
import { URGENCY_OPTIONS, BookRequest, UrgencyOption } from "@/types/loan";

interface BookRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (request: Omit<BookRequest, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  isLoading?: boolean;
  prefillBook?: {
    title: string;
    author?: string;
  };
}

export function BookRequestModal({ 
  open, 
  onOpenChange, 
  onSubmit,
  isLoading,
  prefillBook 
}: BookRequestModalProps) {
  
  const [formData, setFormData] = useState({
    studentName: '', 
    studentEmail: '', 
    bookTitle: '',
    author: '',
    isbn: '',
    category: '',
    notes: '',
    urgency: 'Normal' as UrgencyOption,
    notify: true,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-fill Logic
  useEffect(() => {
    if (open) {
        const userStr = localStorage.getItem("user");
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setFormData(prev => ({
                    ...prev,
                    studentName: user.name || "",
                    studentEmail: user.email || ""
                }));
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        }
        
        if (prefillBook) {
            setFormData(prev => ({
                ...prev,
                bookTitle: prefillBook.title,
                author: prefillBook.author || '',
            }));
        } else {
             // Reset for fresh "New Book Request"
             setFormData(prev => ({
                ...prev,
                bookTitle: '',
                author: '',
                isbn: '',
                category: '',
                notes: ''
            }));
        }
    }
  }, [open, prefillBook]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.bookTitle.trim()) {
      newErrors.bookTitle = 'Book title is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    await onSubmit({
      studentId: '', // Parent will inject this
      studentName: formData.studentName,
      studentEmail: formData.studentEmail,
      bookTitle: formData.bookTitle,
      author: formData.author || undefined,
      isbn: formData.isbn || undefined,
      category: formData.category || undefined,
      notes: formData.notes || undefined,
      urgency: formData.urgency,
      notify: formData.notify,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-secondary flex items-center gap-2">
            <BookPlus className="w-5 h-5 text-primary" />
            {prefillBook ? "Request This Book" : "Request New Book"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {prefillBook 
                ? "This book is currently unavailable. Request it to join the waitlist."
                : "Suggest a new book for the library to acquire."
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          
          {/* Read-Only Student Info */}
          <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border border-border/50">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <User className="w-3 h-3" /> Name
              </Label>
              <p className="text-sm font-medium text-secondary">{formData.studentName || "Loading..."}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Mail className="w-3 h-3" /> Email
              </Label>
               <p className="text-sm font-medium text-secondary truncate" title={formData.studentEmail}>
                  {formData.studentEmail || "Loading..."}
               </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bookTitle" className="flex items-center gap-1">
              <Book className="w-3 h-3" /> Book Title *
            </Label>
            <Input
              id="bookTitle"
              value={formData.bookTitle}
              onChange={(e) => setFormData({ ...formData, bookTitle: e.target.value })}
              placeholder="Enter book title"
              className={errors.bookTitle ? 'border-destructive' : ''}
              disabled={!!prefillBook}
            />
            {errors.bookTitle && (
              <p className="text-xs text-destructive">{errors.bookTitle}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="author">Author</Label>
              <Input
                id="author"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                placeholder="Author Name"
                disabled={!!prefillBook}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="isbn">ISBN</Label>
              <Input
                id="isbn"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {BOOK_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Urgency</Label>
              <Select 
                value={formData.urgency} 
                onValueChange={(value) => 
                  setFormData({ ...formData, urgency: value as UrgencyOption })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {URGENCY_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="flex items-center gap-1">
              <FileText className="w-3 h-3" /> Reason / Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Why do you need this book? (optional)"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="notify"
              checked={formData.notify}
              onCheckedChange={(checked) => 
                setFormData({ ...formData, notify: checked as boolean })
              }
            />
            <Label htmlFor="notify" className="text-sm font-normal cursor-pointer">
              Notify me when available
            </Label>
          </div>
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
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Request'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}