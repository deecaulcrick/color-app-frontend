import React from 'react'
import { GlobalPalette } from '@/types/palettes';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './card';
import { Badge } from './badge';
import { Eye, Heart, Save } from 'lucide-react';
import { useState } from 'react';
import { Button } from './button';
import Link from 'next/link';
import router from 'next/router';

const PaletteCard = ({
    palette,
    onSave
}: {
    palette: GlobalPalette;
    onSave: () => void;
}) => {
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave();
        } finally {
            setIsSaving(false);
        }
    };

    // Fix: Use the correct ID field based on palette source
    const getPaletteId = () => {
        // For search results from ColorMagic, use the global palette ID if it exists
        // Otherwise, we'll need to use externalId and route to a different endpoint
        return palette._id;
    };


    const handleViewDetails = () => {
        const paletteId = getPaletteId();
        if (paletteId) {
            router.push(`/palette/${paletteId}`);
        } else {
            console.error('No valid palette ID found:', palette);
        }
    };

    return (
        <Card className="group overflow-hidden hover:shadow-lg transition-all duration-200 border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900 truncate">
                    {palette.name}
                </CardTitle>
                {palette.description && (
                    <CardDescription className="text-sm text-gray-600 line-clamp-2">
                        {palette.description}
                    </CardDescription>
                )}
            </CardHeader>

            <CardContent className="pb-3">
                {/* Color Swatches */}
                <div className="flex space-x-1 mb-3 rounded-lg overflow-hidden">
                    {palette.colors.slice(0, 5).map((color, index) => (
                        <div
                            key={index}
                            className="flex-1 h-12 group-hover:h-14 transition-all duration-200 cursor-pointer relative"
                            style={{ backgroundColor: color.hex }}
                            title={`${color.name || 'Color'} - ${color.hex}`}
                        >
                            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-200" />
                        </div>
                    ))}
                </div>

                {/* Tags */}
                {palette.tags && palette.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                        {palette.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                            </Badge>
                        ))}
                        {palette.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{palette.tags.length - 3}
                            </Badge>
                        )}
                    </div>
                )}

                {/* Stats */}
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                        <Eye className="h-3 w-3" />
                        <span>{palette.totalViews || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Heart className="h-3 w-3" />
                        <span>{palette.totalLikes || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <Save className="h-3 w-3" />
                        <span>{palette.totalSaves || 0}</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="pt-0">

                <Link href={`/palette/${palette._id}`} className="w-full">
                    <Button variant="outline" className="w-full">
                        View Details
                    </Button>
                </Link>

                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                    {isSaving ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4 mr-2" />
                            Save Palette
                        </>
                    )}
                </Button>

            </CardFooter>
        </Card>
    );
};

export default PaletteCard;