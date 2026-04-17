export const BOOK_CATEGORIES = [
  'Fiction',
  'Non-Fiction',
  'Science',
  'History',
  'Technology',
  'Arts',
  'Philosophy',
  'Biography',
] as const;

export type BookCategory = typeof BOOK_CATEGORIES[number];

export const BOOK_TYPES = ['Hardcover', 'Paperback', 'Ebook'] as const;
export type BookType = typeof BOOK_TYPES[number];

// UPDATED: Simplified Statuses
export const BOOK_STATUSES = ['In Stock', 'Out of Stock'] as const;
export type BookStatus = typeof BOOK_STATUSES[number];

export const SORT_OPTIONS = ['Title', 'Author', 'Added Date', 'Stock'] as const;
export type SortOption = typeof SORT_OPTIONS[number];

export const PAGE_SIZES = [10, 20, 50] as const;
export type PageSize = typeof PAGE_SIZES[number];

export interface Book {
  id: number;
  bookId?: number;
  title: string;
  author: string;
  isbn: string;
  price: number;
  totalCopies: number;
  issuedCopies: number;
  available: number;
  category: BookCategory;
  genre?: string;
  type?: BookType;
  publisher?: string;
  status?: string;
  addedDate?: string;
  
  // --- NEW FIELD ---
  isPremium?: boolean;
}

export interface BookFilters {
  search: string;
  category: BookCategory | 'all';
  type: BookType | 'all';
  status: BookStatus[];
  sort: SortOption;
  sortDirection: 'asc' | 'desc';
  groupByCategory: boolean;
  pageSize: PageSize;
  page: number;
}

export const defaultFilters: BookFilters = {
  search: '',
  category: 'all',
  type: 'all',
  status: [],
  sort: 'Title',
  sortDirection: 'asc',
  groupByCategory: false,
  pageSize: 10,
  page: 1,
};