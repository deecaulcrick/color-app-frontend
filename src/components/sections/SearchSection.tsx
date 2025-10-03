import React from 'react'
import { Search } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SearchSectionProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    isSearching: boolean;
    searchError: string;
    handleSearch: (e: React.FormEvent) => void;
}

function SearchSection({ searchQuery, setSearchQuery, isSearching, searchError, handleSearch }: SearchSectionProps) {
    const { user } = useAuthStore();
    return (
        <>
            <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                    Hello, {user?.firstName || user?.username}! 👋
                </h2>
                <p className="text-xl text-gray-600 mb-8">
                    Find a color palette today
                </p>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <Input
                            type="text"
                            placeholder="Search for color palettes... (e.g., ocean, sunset, modern)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-12 pr-4 py-4 text-lg border-2 border-gray-200 focus:border-indigo-500 rounded-xl shadow-sm"
                            disabled={isSearching}
                        />
                        <Button
                            type="submit"
                            disabled={isSearching || !searchQuery.trim()}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 px-6"
                        >
                            {isSearching ? 'Searching...' : 'Search'}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Search Error */}
            {searchError && (
                <div className="max-w-2xl mx-auto mb-8">
                    <Alert variant="destructive">
                        <AlertDescription>{searchError}</AlertDescription>
                    </Alert>
                </div>
            )}
        </>
    )
}

export default SearchSection