import { Moon, Sun, User, LogOut, Settings, Mail, Calendar, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { useAppStore, useSimpleAuthStore } from '../../lib/store';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '../ui/dropdown-menu';
import { SidebarTrigger } from '../ui/sidebar';
import { Separator } from '../ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Breadcrumbs } from './Breadcrumbs';

export function TopBar() {
  const { theme, setTheme } = useAppStore();
  const { setIsAuthenticated } = useSimpleAuthStore();

  // Мок данные пользователя для демонстрации
  const currentUser = {
    id: '1',
    name: 'Александр Петров',
    email: 'alex.petrov@company.com',
    avatar_url: null,
    role: 'Администратор',
    lastLogin: '2025-01-23 15:30'
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleLogout = () => {
    localStorage.removeItem('simple-auth-storage');
    localStorage.removeItem('auth_token');
    setIsAuthenticated(false);
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border/50 px-4 glass-effect backdrop-blur-lg">
      <SidebarTrigger className="-ml-1 hover-lift" />
      <Separator orientation="vertical" className="mr-2 h-4 bg-border/50" />
      
      <div className="flex-1">
        <Breadcrumbs />
      </div>
      
      <div className="flex items-center gap-3">
        {/* Индикатор AI активности */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full border border-green-500/20">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs font-medium text-green-600 dark:text-green-400">AI Активен</span>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-8 w-8 hover-lift hover:bg-primary-solid/10"
        >
          {theme === 'light' ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover-lift relative">
              <Avatar className="h-8 w-8">
                <AvatarImage src={currentUser.avatar_url || ''} alt={currentUser.name} />
                <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white font-semibold text-xs">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background animate-pulse" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-80 glass-effect border-0 backdrop-blur-lg shadow-xl"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0">
              <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-t-lg">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={currentUser.avatar_url || ''} alt={currentUser.name} />
                  <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white font-semibold">
                    {currentUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Shield className="h-3 w-3 text-green-500" />
                    <span className="text-xs text-green-600 dark:text-green-400">{currentUser.role}</span>
                  </div>
                </div>
              </div>
            </DropdownMenuLabel>
            
            <div className="p-2">
              <div className="px-2 py-3 space-y-2">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium text-xs">{currentUser.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Последний вход:</span>
                  <span className="font-medium text-xs">{currentUser.lastLogin}</span>
                </div>
              </div>
              
              <DropdownMenuSeparator className="bg-border/50" />
              
              <DropdownMenuItem className="focus:bg-primary-solid/10 cursor-pointer">
                <Settings className="h-4 w-4 mr-3" />
                <div className="flex flex-col">
                  <span>Настройки профиля</span>
                  <span className="text-xs text-muted-foreground">Управление аккаунтом</span>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuSeparator className="bg-border/50" />
              
              <DropdownMenuItem 
                onClick={handleLogout}
                className="focus:bg-red-500/10 text-red-600 dark:text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-3" />
                <div className="flex flex-col">
                  <span>Выйти из системы</span>
                  <span className="text-xs text-muted-foreground">Завершить текущую сессию</span>
                </div>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}