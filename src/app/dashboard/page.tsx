// src/app/dashboard/page.tsx
'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Palette as PaletteIcon } from 'lucide-react';
import { paletteApi } from '@/lib/api';
import { GlobalPalette } from '@/types/palettes';
import SearchSection from '@/components/sections/SearchSection';
import LoadingSearch from '@/components/sections/LoadingSearch';
import Header from '@/components/sections/Header';

import SearchResults from '@/components/sections/SearchResults';

export default function DashboardPage() {
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<GlobalPalette[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        setSearchError('');
        setHasSearched(true);

        try {
            const response = await paletteApi.search(searchQuery.trim());
            setSearchResults(response.data.palettes);
        } catch (error: any) {
            setSearchError(error.response?.data?.message || 'Failed to search palettes');
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSavePalette = async (palette: GlobalPalette) => {
        try {
            await paletteApi.save({
                userId: user?.id,
                externalId: palette.externalId,
                name: palette.name,
                description: palette.description,
                colors: palette.colors,
                tags: palette.tags,
            });

            // Update the palette's saved status in the results
            setSearchResults(prev =>
                prev.map(p =>
                    p.externalId === palette.externalId
                        ? { ...p, isSaved: true }
                        : p
                )
            );
        } catch (error: any) {
            console.error('Failed to save palette:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <Header />

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Section */}
                <SearchSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} isSearching={isSearching} searchError={searchError} handleSearch={handleSearch} />


                {/* Loading State */}
                {isSearching && (
                    <LoadingSearch />
                )}

                {/* Search Results */}
                {hasSearched && !isSearching && (

                    <SearchResults searchResults={searchResults} searchQuery={searchQuery} handleSavePalette={handleSavePalette} />

                )}

                {/* Initial State - No Search Yet */}
                {!hasSearched && !isSearching && (
                    <div className="text-center py-12">
                        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-auto">
                            <PaletteIcon className="h-16 w-16 text-indigo-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">
                                Ready to explore?
                            </h3>
                            <p className="text-gray-600 text-sm">
                                Search for color palettes to get started. Try keywords like "nature", "vintage", or "minimalist".
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div >
    );
}

// Palette Card Component
