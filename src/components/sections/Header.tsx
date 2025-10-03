import React from 'react'
import { Palette as PaletteIcon } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';

function Header() {
    const { user, logout } = useAuthStore();
    return (
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <PaletteIcon className="h-8 w-8 text-indigo-600" />
                        <h1 className="text-2xl font-bold text-gray-900">Color Palette</h1>
                    </div>

                    <nav className="hidden md:flex items-center space-x-6">
                        <Button variant="ghost">Dashboard</Button>
                        <Button variant="ghost">My Palettes</Button>
                        <Button variant="ghost">Folders</Button>
                        <Button variant="ghost">Popular</Button>
                    </nav>

                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600 hidden sm:block">
                            Welcome back, {user?.firstName || user?.username}!
                        </span>
                        <Button variant="outline" size="sm">
                            My Palettes
                        </Button>
                        <Button variant="outline" size="sm" onClick={logout}>
                            Sign Out
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Header