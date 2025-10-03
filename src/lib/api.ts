import axios from 'axios';
import { AuthResponse, LoginCredentials, RegisterData } from '@/types/auth';
import { ApiResponse, ApiError } from '@/types/api';
import { GlobalPalette, UserPalette, Folder } from '@/types/palettes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear auth and redirect to login
            if (typeof window !== 'undefined') {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authApi = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    register: async (data: RegisterData): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/register', data);
        return response.data;
    },

    getMe: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },
};

// Palette API calls
export const paletteApi = {
    search: async (query: string, limit = 20) => {
        const response = await api.get<ApiResponse<{ palettes: GlobalPalette[]; total: number; query: string }>>('/palettes/search', {
            params: { q: query, limit }
        });
        return response.data;
    },

    getPopular: async (page = 1, limit = 20, timeframe = 'all') => {
        const response = await api.get<ApiResponse<{ palettes: GlobalPalette[]; pagination: any }>>('/palettes/popular', {
            params: { page, limit, timeframe }
        });
        return response.data;
    },

    getuser: async (page = 1, limit = 20, folderId?: string) => {
        const response = await api.get<ApiResponse<{ userPalettes: UserPalette[]; pagination: any }>>('/palettes/user', {
            params: { page, limit, folderId }
        });
        return response.data;
    },

    save: async (paletteData: any) => {
        const response = await api.post<ApiResponse<UserPalette>>('/palettes/save', paletteData);
        return response.data;
    },

    create: async (paletteData: any) => {
        const response = await api.post<ApiResponse<UserPalette>>('/palettes/create', paletteData);
        return response.data;
    },

    unsave: async (userPaletteId: string) => {
        const response = await api.delete(`/palettes/user/${userPaletteId}`);
        return response.data;
    },

    getGlobal: async (paletteId: string) => {
        const response = await api.get<ApiResponse<{ palette: GlobalPalette }>>(`/palettes/global/${paletteId}`);
        return response.data;
    },
};

// Folder API calls
export const folderApi = {
    getAll: async () => {
        const response = await api.get<ApiResponse<{ folders: Folder[] }>>('/folders');
        return response.data;
    },

    create: async (folderData: { name: string; description?: string; color?: string }) => {
        const response = await api.post<ApiResponse<{ folder: Folder }>>('/folders', folderData);
        return response.data;
    },

    update: async (folderId: string, updates: any) => {
        const response = await api.put<ApiResponse<{ folder: Folder }>>(`/folders/${folderId}`, updates);
        return response.data;
    },

    delete: async (folderId: string) => {
        const response = await api.delete(`/folders/${folderId}`);
        return response.data;
    },
};

export default api;