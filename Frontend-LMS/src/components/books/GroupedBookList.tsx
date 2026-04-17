import { useState } from "react";
import { ChevronDown, ChevronRight, Book as BookIcon } from "lucide-react";
import { Book, BOOK_CATEGORIES } from "@/types/book";
import { cn } from "@/lib/utils";

interface GroupedBookListProps {
  books: Book[];
  renderBookRow: (book: Book) => React.ReactNode;
  renderBookCard?: (book: Book) => React.ReactNode;
  viewMode?: "table" | "grid";
}

const GroupedBookList = ({
  books,
  renderBookRow,
  renderBookCard,
  viewMode = "table",
}: GroupedBookListProps) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(BOOK_CATEGORIES)
  );

  const groupedBooks = BOOK_CATEGORIES.reduce((acc, category) => {
    const categoryBooks = books.filter((book) => book.category === category);
    if (categoryBooks.length > 0) {
      acc[category] = categoryBooks;
    }
    return acc;
  }, {} as Record<string, Book[]>);

  const toggleGroup = (category: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  if (Object.keys(groupedBooks).length === 0) {
    return (
      <div className="text-center py-12">
        <BookIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No books found matching your filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {Object.entries(groupedBooks).map(([category, categoryBooks]) => (
        <div
          key={category}
          className="border border-border rounded-lg overflow-hidden"
        >
          {/* Category Header */}
          <button
            onClick={() => toggleGroup(category)}
            className="w-full flex items-center justify-between p-4 bg-card hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              {expandedGroups.has(category) ? (
                <ChevronDown className="w-5 h-5 text-primary" />
              ) : (
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="font-heading font-bold text-secondary">
                {category}
              </span>
              <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium">
                {categoryBooks.length} book{categoryBooks.length !== 1 ? "s" : ""}
              </span>
            </div>
          </button>

          {/* Category Books */}
          {expandedGroups.has(category) && (
            <div className={cn(
              viewMode === "grid" 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4" 
                : ""
            )}>
              {viewMode === "table" ? (
                categoryBooks.map((book) => renderBookRow(book))
              ) : (
                categoryBooks.map((book) =>
                  renderBookCard ? renderBookCard(book) : renderBookRow(book)
                )
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default GroupedBookList;
