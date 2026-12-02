import { useState, useEffect, useCallback, useRef, createContext, useContext, type ReactNode } from 'react';
import { useAccess } from '@/contexts/AccessContext';
import { supabase } from '@/integrations/supabase/client';
import {
  fetchNotifications as fetchNotificationsService,
  markNotificationRead,
  markAllNotificationsRead,
  createMentionNotification,
  deleteNotification as deleteNotificationService,
  clearAllNotifications as clearAllService,
  type UserNotification,
} from '@/lib/supabase/notifications';

export type { UserNotification };
export { createMentionNotification };

const useNotificationsState = () => {
  const { user } = useAccess();
  const userId = user?.id;
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      if (!userId) { setNotifications([]); setUnreadCount(0); return; }
      const data = await fetchNotificationsService(userId);
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.is_read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const markAsRead = async (notificationId: string) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, is_read: true, read_at: new Date().toISOString() } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await markAllNotificationsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await deleteNotificationService(notificationId);
      const wasUnread = notifications.find(n => n.id === notificationId && !n.is_read);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const clearAllNotifications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await clearAllService(user.id);
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  };

  // Set up realtime subscription with proper cleanup
  useEffect(() => {
    fetchNotifications();

    let mounted = true;

    const setupSubscription = async () => {
      if (!userId || !mounted) return;

      const channel = supabase
        .channel('user_notifications_changes')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'user_notifications',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            if (!mounted) return;
            const newNotification = payload.new as UserNotification;
            setNotifications(prev => [newNotification, ...prev.filter(n => n.id !== newNotification.id)].slice(0, 50));
            if (!newNotification.is_read) setUnreadCount(prev => prev + 1);
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'user_notifications',
            filter: `user_id=eq.${userId}`
          },
          () => {
            if (mounted) fetchNotifications();
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'user_notifications',
            filter: `user_id=eq.${userId}`
          },
          () => {
            if (mounted) fetchNotifications();
          }
        )
        .subscribe();

      channelRef.current = channel;
    };

    setupSubscription();

    return () => {
      mounted = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    refetch: fetchNotifications
  };
};

const NotificationsContext = createContext<ReturnType<typeof useNotificationsState> | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const state = useNotificationsState();
  return <NotificationsContext.Provider value={state}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const state = useContext(NotificationsContext);
  if (!state) throw new Error('useNotifications requires NotificationsProvider');
  return state;
}
