import { create } from 'zustand';
import { User } from '@/types/auth';
import { authApi } from '@/lib/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isLoading: false,
    isAuthenticated: false,

    login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
            const response = await authApi.login({ email, password });
            const { user, token } = response.data;

            // Store in localStorage
            localStorage.setItem('auth_token', token);
            localStorage.setItem('user_data', JSON.stringify(user));

            set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    register: async (data) => {
        set({ isLoading: true });
        try {
            const response = await authApi.register(data);
            const { user, token } = response.data;

            // Store in localStorage
            localStorage.setItem('auth_token', token);
            localStorage.setItem('user_data', JSON.stringify(user));

            set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        set({
            user: null,
            token: null,
            isAuthenticated: false
        });
        window.location.href = '/login';
    },

    checkAuth: async () => {
        const token = localStorage.getItem('auth_token');
        const userData = localStorage.getItem('user_data');

        if (token && userData) {
            try {
                const user = JSON.parse(userData);
                set({
                    user,
                    token,
                    isAuthenticated: true
                });

                // Optionally verify token with backend
                await authApi.getMe();
            } catch (error) {
                // Token invalid, clear auth
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false
                });
            }
        }
    },

}));