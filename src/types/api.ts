export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
    pagination?: {
        current: number;
        pages: number;
        total: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}

export interface ApiError {
    success: false;
    message: string;
    errors?: Array<{
        field: string;
        message: string;
    }>;
}
