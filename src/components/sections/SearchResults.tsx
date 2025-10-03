import React from 'react'
import PaletteCard from '../ui/PaletteCard'
import { Palette as PaletteIcon } from 'lucide-react';

interface ChildProps {
    searchResults: any[];
    searchQuery: string;
    handleSavePalette: (palette: any) => void;
}

function SearchResults({ searchResults, searchQuery, handleSavePalette }: ChildProps) {
    return (
        <>
            <>
                {searchResults.length > 0 ? (
                    <>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-semibold text-gray-900">
                                Search Results ({searchResults.length})
                            </h3>
                            <p className="text-gray-600">
                                Showing results for &quot;{searchQuery}&quot;
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {searchResults.map((palette) => (
                                <PaletteCard
                                    key={palette.externalId || palette.id}
                                    palette={palette}
                                    onSave={() => handleSavePalette(palette)}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12">
                        <PaletteIcon className="h-24 w-24 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">
                            No palettes found
                        </h3>
                        <p className="text-gray-500">
                            Try searching for different keywords like &quot;ocean&quot;, &quot;sunset&quot;, or &quot;modern&quot;
                        </p>
                    </div>
                )}
            </>
        </>
    )
}

export default SearchResults