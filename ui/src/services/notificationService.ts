import api from './api';

export interface Notification {
    id: string;
    message: string;
    level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    is_read: boolean;
    created_at: string;
}

export interface NotificationResponse {
    notifications: Notification[];
    unread_count: number;
}

const notificationService = {
    getNotifications: async (): Promise<NotificationResponse> => {
        const response = await api.get<NotificationResponse>('/notifications/');
        return response.data;
    },

    markAsRead: async (id: string): Promise<void> => {
        await api.patch(`/notifications/${id}/read/`);
    },

    markAllAsRead: async (): Promise<void> => {
        await api.post('/notifications/');
    },
};

export default notificationService;
