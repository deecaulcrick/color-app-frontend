// src/app/palette/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Save, 
  Heart, 
  Eye, 
  Copy, 
  Download, 
  Share2, 
  Palette as PaletteIcon,
  Check,
  Folder,
  Tag,
  User,
  Calendar
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { paletteApi } from '@/lib/api';
import { GlobalPalette } from '@/types/palette';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function PaletteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [palette, setPalette] = useState<GlobalPalette | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchPalette(params.id as string);
    }
  }, [params.id]);

  const fetchPalette = async (id: string) => {
    try {
      setIsLoading(true);
      setError('');
      const response = await paletteApi.getGlobal(id);
      setPalette(response.data.palette);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load palette');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePalette = async () => {
    if (!palette || !user) return;

    setIsSaving(true);
    try {
      await paletteApi.save({
        externalId: palette.externalId,
        name: palette.name,
        description: palette.description,
        colors: palette.colors,
        tags: palette.tags,
      });
      
      setPalette(prev => prev ? { ...prev, isSaved: true } : null);
    } catch (error: any) {
      console.error('Failed to save palette:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const copyColorToClipboard = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      setCopiedColor(color);
      setTimeout(() => setCopiedColor(null), 2000);
    } catch (error) {
      console.error('Failed to copy color:', error);
    }
  };

  const downloadPalette = () => {
    if (!palette) return;
    
    const paletteData = {
      name: palette.name,
      colors: palette.colors,
      tags: palette.tags,
      description: palette.description
    };
    
    const blob = new blob([JSON.stringify(paletteData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${palette.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <PaletteDetailSkeleton />;
  }

  if (error || !palette) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Palette Not Found</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <Alert variant="destructive">
              <AlertDescription>{error || 'This palette could not be found.'}</AlertDescription>
            </Alert>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{palette.name}</h1>
              <p className="text-sm text-gray-600">
                {palette.source === 'colormagic' ? 'ColorMagic' : 'User Created'} • 
                {new Date(palette.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={downloadPalette}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <SharePaletteDialog palette={palette} />
              {user && (
                palette.isSaved ? (
                  <Button variant="outline" disabled>
                    <Save className="h-4 w-4 mr-2" />
                    Saved
                  </Button>
                ) : (
                  <Button 
                    onClick={handleSavePalette}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </>
                    )}
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Color Display */}
          <div className="lg:col-span-2 space-y-6">
            {/* Large Color Swatches */}
            <Card>
              <CardHeader>
                <CardTitle>Colors</CardTitle>
                <CardDescription>
                  Click any color to copy its hex code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {palette.colors.map((color, index) => (
                    <ColorSwatch
                      key={index}
                      color={color}
                      index={index}
                      isLarge
                      onCopy={() => copyColorToClipboard(color.hex)}
                      isCopied={copiedColor === color.hex}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Color Formats */}
            <Card>
              <CardHeader>
                <CardTitle>Color Formats</CardTitle>
                <CardDescription>
                  All color codes for easy copying
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {palette.colors.map((color, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4 mb-3">
                        <div 
                          className="w-8 h-8 rounded border border-gray-200"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="font-medium">
                          {color.name || `Color ${index + 1}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div>
                          <Label className="text-xs text-gray-500">HEX</Label>
                          <div className="flex items-center space-x-2">
                            <Input value={color.hex} readOnly className="font-mono" />
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => copyColorToClipboard(color.hex)}
                            >
                              {copiedColor === color.hex ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </Button>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">RGB</Label>
                          <Input 
                            value={`rgb(${color.rgb?.r || 0}, ${color.rgb?.g || 0}, ${color.rgb?.b || 0})`} 
                            readOnly 
                            className="font-mono" 
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">HSL</Label>
                          <Input 
                            value={`hsl(${color.hsl?.h || 0}, ${color.hsl?.s || 0}%, ${color.hsl?.l || 0}%)`} 
                            readOnly 
                            className="font-mono" 
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Palette Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PaletteIcon className="h-5 w-5" />
                  <span>Palette Info</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {palette.description && (
                  <div>
                    <Label className="text-sm font-medium">Description</Label>
                    <p className="text-sm text-gray-600 mt-1">{palette.description}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-gray-400" />
                    <span>{palette.totalViews || 0} views</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Heart className="h-4 w-4 text-gray-400" />
                    <span>{palette.totalLikes || 0} likes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Save className="h-4 w-4 text-gray-400" />
                    <span>{palette.totalSaves || 0} saves</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <PaletteIcon className="h-4 w-4 text-gray-400" />
                    <span>{palette.colors.length} colors</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span>Source: {palette.source === 'colormagic' ? 'ColorMagic' : 'User Created'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>Created: {new Date(palette.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {palette.tags && palette.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Tag className="h-5 w-5" />
                    <span>Tags</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {palette.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => copyColorToClipboard(palette.colors.map(c => c.hex).join(', '))}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy All Colors
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={downloadPalette}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download JSON
                </Button>
                <SharePaletteDialog palette={palette} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Color Swatch Component
function ColorSwatch({ 
  color, 
  index, 
  isLarge = false, 
  onCopy, 
  isCopied 
}: { 
  color: any; 
  index: number; 
  isLarge?: boolean; 
  onCopy: () => void; 
  isCopied: boolean;
}) {
  return (
    <div 
      className={`group relative overflow-hidden rounded-lg border border-gray-200 cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg ${
        isLarge ? 'aspect-square' : 'h-20'
      }`}
      onClick={onCopy}
    >
      <div 
        className="w-full h-full"
        style={{ backgroundColor: color.hex }}
      />
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200" />
      <div className="absolute inset-0 flex flex-col justify-end p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="text-sm font-medium drop-shadow-sm">
          {color.name || `Color ${index + 1}`}
        </div>
        <div className="text-xs font-mono drop-shadow-sm">
          {color.hex}
        </div>
        {isCopied && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white text-gray-900 px-2 py-1 rounded text-xs font-medium">
              Copied!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Share Dialog Component
function SharePaletteDialog({ palette }: { palette: GlobalPalette }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/palette/${palette.id}`;

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Palette</DialogTitle>
          <DialogDescription>
            Share this beautiful palette with others
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="share-url">Share URL</Label>
            <div className="flex space-x-2 mt-1">
              <Input 
                id="share-url"
                value={shareUrl} 
                readOnly 
                className="font-mono text-sm"
              />
              <Button onClick={copyShareUrl} size="sm">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          
          {/* Color preview in dialog */}
          <div>
            <Label>Preview</Label>
            <div className="flex space-x-1 mt-2 rounded overflow-hidden">
              {palette.colors.map((color, index) => (
                <div
                  key={index}
                  className="flex-1 h-12"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2">{palette.name}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copyShareUrl}>
            {copied ? 'Copied!' : 'Copy Link'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Loading Skeleton
function PaletteDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-9 w-20" />
            <div className="flex-1">
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-48" />
            </div>
            <div className="flex space-x-2">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-20" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="aspect-square rounded-lg" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-6 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}