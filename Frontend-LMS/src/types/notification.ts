export type NotificationType = 
  | 'LOW_STOCK' 
  | 'DAMAGED' 
  | 'ISSUE_REQUEST' 
  | 'RETURN_DUE' 
  | 'RETURN_OVERDUE' 
  | 'LIBRARIAN_REQUEST' 
  | 'STUDENT_REQUEST' 
  | 'NEW_ARRIVAL' 
  | 'GENERAL';

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  isRead: boolean; // Note: Ensure backend sends 'isRead' (boolean), not 'read'
  timestamp: string;
  metadata?: string;
  actionable?: boolean; // Optional helper
}