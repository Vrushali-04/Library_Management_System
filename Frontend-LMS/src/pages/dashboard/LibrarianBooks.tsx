import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Plus, Edit, Trash2, Book as BookIcon, Loader2, IndianRupee, 
  Crown 
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FilterBar from "@/components/books/FilterBar";
import GroupedBookList from "@/components/books/GroupedBookList";
import { useBookFilters } from "@/hooks/useBookFilters";
import { Book, BOOK_CATEGORIES, BookCategory, BookType } from "@/types/book";
import { books as booksApi } from "@/lib/api";

const LibrarianBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // --- 1. Fetch Data ---
  const loadBooks = async () => {
    try {
      setIsLoading(true);
      const data = await booksApi.getAll();
      
      const mappedBooks = data.map((b: any) => ({
        ...b,
        id: b.bookId, 
        category: b.genre || "Technology",
        available: (b.totalCopies || 1) - (b.issuedCopies || 0),
        // Handle Jackson serialization (boolean 'isPremium' often serializes to 'premium')
        isPremium: b.premium !== undefined ? b.premium : (b.isPremium || false)
      }));
      
      setBooks(mappedBooks);
      setSelectedIds([]); 
    } catch (error) {
      console.error(error);
      toast.error("Failed to load book inventory");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const { filters, setFilters, paginatedBooks, filteredBooks, totalPages, totalResults, exportToCSV } = useBookFilters(books);
  
  // --- 2. Form State ---
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "Technology" as BookCategory,
    type: "Paperback" as BookType,
    publisher: "",
    price: "",      
    totalCopies: "1",
    isPremium: false // Default to false
  });

  const resetForm = () => {
    setBookForm({
      title: "",
      author: "",
      isbn: "",
      category: "Technology",
      type: "Paperback",
      publisher: "",
      price: "",
      totalCopies: "1",
      isPremium: false
    });
    setEditingBook(null);
  };

  // --- 3. CRUD Actions ---
  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if(Number(bookForm.price) <= 0) {
        toast.error("Price must be greater than 0");
        return;
    }
    if(Number(bookForm.totalCopies) < 1) {
        toast.error("Total copies must be at least 1");
        return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        title: bookForm.title,
        author: bookForm.author,
        price: parseFloat(bookForm.price),
        totalCopies: parseInt(bookForm.totalCopies),
        genre: bookForm.category,
        publisher: bookForm.publisher || "Unknown",
        isbn: bookForm.isbn || undefined,
        type: bookForm.type,
        isPremium: bookForm.isPremium // Ensure this is sent
      };

      if (editingBook) {
        await booksApi.update(editingBook.id, payload);
        Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: 'Book details have been updated.',
            confirmButtonColor: '#A77B28'
        });
      } else {
        await booksApi.add(payload);
        Swal.fire({
            icon: 'success',
            title: 'Added!',
            text: 'New book added to inventory.',
            confirmButtonColor: '#A77B28'
        });
      }
      
      await loadBooks();
      setShowAddModal(false);
      resetForm();

    } catch (error: any) {
      console.error(error);
      Swal.fire('Error', 'Operation failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    // Populate form with existing data (including Premium status)
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      type: book.type || "Paperback",
      publisher: book.publisher || "", 
      price: book.price ? book.price.toString() : "",
      totalCopies: book.totalCopies ? book.totalCopies.toString() : "1",
      isPremium: book.isPremium || false // CRITICAL: Load saved state
    });
    setShowAddModal(true);
  };

  const handleDelete = async (book: Book) => {
    const result = await Swal.fire({
        title: 'Delete Book?',
        text: `Are you sure you want to delete "${book.title}"? This will remove all copies.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
        try {
            await booksApi.delete(book.id);
            // Optimistic update
            setBooks(prev => prev.filter((b) => b.id !== book.id));
            Swal.fire('Deleted!', 'Book has been removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Could not delete book', 'error');
        }
    }
  };

  // --- Render Row ---
  const renderBookRow = (book: Book) => (
    <tr key={book.id} className="border-b border-border/50 hover:bg-card/50 transition-colors">
      <td className="py-3 px-4">
        {/* Simple checkbox for UI consistency, functional selection handled in previous examples */}
        <Checkbox disabled /> 
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center relative">
            <BookIcon className="w-5 h-5 text-primary" />
            {book.isPremium && (
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 border border-yellow-200 shadow-sm" title="Premium Book">
                    <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />
                </div>
            )}
          </div>
          <div>
            <span className="font-medium text-secondary block line-clamp-1">{book.title}</span>
            <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                   <IndianRupee className="w-3 h-3"/> {book.price}
                </span>
                {book.isPremium && (
                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold border border-amber-200">
                        PREMIUM
                    </span>
                )}
            </div>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-muted-foreground text-sm">{book.author}</td>
      <td className="py-3 px-4">
        <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium whitespace-nowrap">
          {book.category}
        </span>
      </td>
      <td className="py-3 px-4">
        <div className="flex flex-col">
            <span className={`text-xs font-bold ${
            book.available > 0 ? "text-green-600" : "text-red-600"
            }`}>
            {book.available > 0 ? "In Stock" : "Out of Stock"}
            </span>
            <span className="text-xs text-muted-foreground">
            {book.available} / {book.totalCopies} copies
            </span>
        </div>
      </td>
      <td className="py-3 px-4 text-right">
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => handleEdit(book)}>
            <Edit className="w-3 h-3 md:mr-1" />
            <span className="hidden md:inline">Edit</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2 text-xs text-destructive border-destructive hover:bg-destructive/10"
            onClick={() => handleDelete(book)}
          >
            <Trash2 className="w-3 h-3 md:mr-1" />
            <span className="hidden md:inline">Delete</span>
          </Button>
        </div>
      </td>
    </tr>
  );

  return (
    <DashboardLayout role="librarian">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">Manage Books</h2>
        <p className="text-muted-foreground">Add new titles, set prices, and manage inventory count.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border">
        {/* Actions Bar */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-heading text-lg font-bold text-secondary">Inventory</h3>
          <Button className="btn-gold" onClick={() => { resetForm(); setShowAddModal(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add New Book
          </Button>
        </div>

        <div className="mb-6">
          <FilterBar
            filters={filters}
            onFiltersChange={setFilters}
            onExport={exportToCSV}
            totalResults={totalResults}
          />
        </div>

        {isLoading ? (
            <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border/50">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-slate-50">
                  <th className="py-3 px-4 w-[50px]">#</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Title</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Author</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Category</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedBooks.length > 0 ? (
                  paginatedBooks.map(renderBookRow)
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-muted-foreground">
                        <p>No books found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={showAddModal} onOpenChange={(open) => { setShowAddModal(open); if(!open) resetForm(); }}>
        <DialogContent className="bg-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-secondary">
              {editingBook ? "Edit Book Details" : "Add New Book"}
            </DialogTitle>
            <DialogDescription>
                Details of the book including premium status.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddBook} className="space-y-4">
            {/* Title & Author */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Book Title</Label>
                    <Input id="title" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="author">Author</Label>
                    <Input id="author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
                </div>
            </div>
            
            {/* Price & Copies */}
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                <Label>Price (₹)</Label>
                <Input type="number" value={bookForm.price} onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })} required min="1" />
              </div>
               <div className="space-y-2">
                <Label>Total Copies</Label>
                <Input type="number" value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} required min="1" />
              </div>
            </div>

            {/* Category & ISBN */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={bookForm.category} onValueChange={(val: BookCategory) => setBookForm({ ...bookForm, category: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-white">
                    {BOOK_CATEGORIES.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ISBN</Label>
                <Input value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} placeholder="Optional" />
              </div>
            </div>

            {/* --- PREMIUM CHECKBOX --- */}
            <div className="flex items-start space-x-3 border p-4 rounded-lg bg-yellow-50/50 border-yellow-200">
                <Checkbox 
                    id="isPremium" 
                    checked={bookForm.isPremium}
                    onCheckedChange={(checked) => setBookForm({...bookForm, isPremium: checked as boolean})}
                    className="mt-1 data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                />
                <div className="space-y-1">
                    <Label htmlFor="isPremium" className="font-semibold text-amber-800 cursor-pointer flex items-center gap-2">
                        <Crown className="w-4 h-4 fill-amber-600 text-amber-600" />
                        Mark as Premium Book
                    </Label>
                    <p className="text-xs text-muted-foreground">
                        Restricts access to this book. Only students with a "Premium" membership plan can borrow it.
                    </p>
                </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" className="btn-gold" disabled={isSubmitting}>
                 {isSubmitting ? <Loader2 className="animate-spin mr-2"/> : (editingBook ? "Update" : "Add Book")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default LibrarianBooks;