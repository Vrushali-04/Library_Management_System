import { Book as BookIcon, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Book } from "@/types/book";

interface RelatedBooksPopoverProps {
  relatedBooks: string[];
  allBooks: Book[];
  onBookClick?: (book: Book) => void;
}

const RelatedBooksPopover = ({
  relatedBooks,
  allBooks,
  onBookClick,
}: RelatedBooksPopoverProps) => {
  if (!relatedBooks || relatedBooks.length === 0) return null;

  const relatedBookDetails = allBooks.filter(
    (book) => relatedBooks.includes(book.isbn) || relatedBooks.includes(String(book.id))
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="text-xs px-2 py-1 h-auto"
        >
          Related ({relatedBooks.length})
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2 bg-white" align="start">
        <p className="text-xs font-semibold text-muted-foreground mb-2 px-2">
          Related Books
        </p>
        <div className="space-y-1">
          {relatedBookDetails.length > 0 ? (
            relatedBookDetails.map((book) => (
              <button
                key={book.id}
                onClick={() => onBookClick?.(book)}
                className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-card text-left transition-colors"
              >
                <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <BookIcon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary truncate">
                    {book.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {book.author}
                  </p>
                </div>
                <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              </button>
            ))
          ) : (
            relatedBooks.map((isbn, idx) => (
              <div key={idx} className="px-2 py-1 text-sm text-muted-foreground">
                ISBN: {isbn}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default RelatedBooksPopover;
