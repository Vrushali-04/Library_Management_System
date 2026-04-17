export interface Loan {
  id: string;
  bookId: number;
  studentId: string;
  studentName: string;
  bookTitle: string;
  bookAuthor: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'due-soon' | 'overdue' | 'returned' | 'returned-late';
  fine?: number;
}

export interface BookRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  bookTitle: string;
  author?: string;
  isbn?: string;
  category?: string;
  notes?: string;
  urgency: 'Normal' | 'Important' | 'High';
  notify: boolean;
  status: 'Pending' | 'Approved' | 'Denied' | 'Ordered';
  createdAt: string;
  adminNotes?: string;
}

export const URGENCY_OPTIONS = ['Normal', 'Important', 'High'] as const;
export type UrgencyOption = typeof URGENCY_OPTIONS[number];

export const REQUEST_STATUSES = ['Pending', 'Approved', 'Denied', 'Ordered'] as const;
export type RequestStatus = typeof REQUEST_STATUSES[number];

// UPDATED SETTINGS TO MATCH REQUIREMENTS
export const LIBRARY_SETTINGS = {
  maxBooksPerUser: 5,
  defaultLoanDays: 7, // FIXED: Changed to 7 days
  flatLateFine: 0,    // REMOVED: Set to 0 or unused, we rely on backend fine
  maxRenewals: 2,
  currency: '₹',
};