import { useState, useEffect, useCallback } from "react";
import { notifications as notificationApi } from "@/lib/api";
import { Notification } from "@/types/notification";
import { toast } from "sonner";

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const getUserId = () => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return Number(JSON.parse(userStr).id);
    } catch {
      return null;
    }
  };

  const fetchNotifications = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      const data = await notificationApi.getAll(userId);
      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch & Poll
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); 
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // --- ACTIONS ---

  const markAsRead = async (id: number) => {
    // 1. Optimistic Update (Immediate UI change)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    
    try {
      // 2. API Call
      await notificationApi.markRead(id);
      // Do NOT re-fetch immediately to prevent race conditions
    } catch (error) {
      toast.error("Failed to update status");
      fetchNotifications(); // Revert on error
    }
  };

  const markAllAsRead = async () => {
    const userId = getUserId();
    if (!userId) return;

    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await notificationApi.markAllRead(userId);
      toast.success("All marked as read");
    } catch (error) {
      fetchNotifications();
    }
  };

  const deleteNotification = async (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await notificationApi.delete(id);
      toast.success("Notification removed");
    } catch (error) {
      toast.error("Failed to delete");
      fetchNotifications();
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications
  };
}