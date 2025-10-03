export interface Color {
    hex: string;
    name?: string;
    rgb?: {
        r: number;
        g: number;
        b: number;
    };
    hsl?: {
        h: number;
        s: number;
        l: number;
    };
}

export interface GlobalPalette {
    _id: string;
    name: string;
    description?: string;
    colors: Color[];
    tags: string[];
    source: 'user' | 'colormagic' | 'generated';
    externalId?: string;
    totalSaves: number;
    totalLikes: number;
    totalViews: number;
    isPublic: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UserPaletteData {
    folderId?: string;
    personalNotes: string;
    personalTags: string[];
    isLiked: boolean;
    savedAt: string;
}

export interface UserPalette {
    savedPaletteId: string;
    paletteId: string;
    globalPalette: GlobalPalette;
    userSaveData: UserPaletteData;
}

export interface Folder {
    id: string;
    name: string;
    description?: string;
    color: string;
    userId: string;
    isDefault: boolean;
    paletteCount: number;
    createdAt: string;
    updatedAt: string;
}