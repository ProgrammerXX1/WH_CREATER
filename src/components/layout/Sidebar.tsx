import { useLocation, Link } from 'react-router-dom';
import { 
  Database, 
  MessageSquare, 
  MessageCircle, 
  Key, 
  Settings,
  Bot,
  Sparkles,
  Zap,
  Activity,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  LogOut
} from 'lucide-react';
import { useSimpleAuthStore } from '../../lib/store';
import { Button } from '../ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from '../ui/sidebar';

const navigation = [
  { name: 'Наборы данных', href: '/datasets', icon: Database, color: 'text-blue-500' },
  { name: 'Чат', href: '/chat', icon: MessageSquare, color: 'text-green-500' },
  { name: 'WhatsApp', href: '/whatsapp', icon: MessageCircle, color: 'text-emerald-500' },
  { name: 'API Ключи', href: '/api-keys', icon: Key, color: 'text-yellow-500' },
  { name: 'Настройки', href: '/settings', icon: Settings, color: 'text-purple-500' },
];

export function AppSidebar() {
  const location = useLocation();
  const { setIsAuthenticated } = useSimpleAuthStore();

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <Sidebar className="glass-effect border-0 h-screen flex flex-col">
      <SidebarHeader className="border-b border-sidebar-border/50 bg-gradient-to-r from-primary-solid/5 to-info-solid/5 flex-shrink-0">
        <div className="flex items-center gap-3 px-4 py-4">
          <div className="relative">
            <div className="relative p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <div className="relative">
                <MessageCircle className="h-6 w-6 text-white" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                  <Bot className="h-2.5 w-2.5 text-green-600" />
                </div>
              </div>
            </div>
            <Sparkles className="absolute -bottom-1 -left-1 h-4 w-4 text-emerald-400 animate-bounce" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gradient">WAI</span>
              <div className="px-2 py-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full">
                <span className="text-xs font-medium text-green-600 dark:text-green-400">WhatsApp + AI</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Умная мессенджер-панель</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="flex-1 flex flex-col px-2 py-4 overflow-hidden">
        <SidebarGroup className="flex-shrink-0">
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Навигация
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {navigation.map((item, index) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location.pathname === item.href}
                    className="group relative overflow-hidden rounded-xl transition-all duration-300 hover:bg-gradient-to-r hover:from-primary-solid/10 hover:to-info-solid/10 hover-lift"
                  >
                    <Link to={item.href} className="flex items-center gap-3 px-3 py-3">
                      <div className={`relative p-2 rounded-lg ${item.color} bg-current/10 group-hover:scale-110 transition-transform duration-300`}>
                        <item.icon className="h-4 w-4 relative z-10" />
                        <div className="absolute inset-0 bg-current rounded-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                      </div>
                      <span className="font-medium group-hover:text-primary-solid transition-colors duration-300">
                        {item.name}
                      </span>
                      {/* Индикатор активности */}
                      {location.pathname === item.href && (
                        <div className="absolute right-2 w-2 h-2 bg-primary-solid rounded-full animate-bounce" />
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        {/* Системная информация */}
        <div className="mt-auto space-y-4 flex-shrink-0">
          {/* Статистика системы */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/10">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="h-4 w-4 text-green-500" />
              <span className="text-sm font-semibold">Состояние системы</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="h-3 w-3 text-blue-500" />
                  <span className="text-xs text-muted-foreground">ЦП</span>
                </div>
                <span className="text-xs font-medium text-blue-600">24%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardDrive className="h-3 w-3 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Память</span>
                </div>
                <span className="text-xs font-medium text-purple-600">8.2 ГБ</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="h-3 w-3 text-orange-500" />
                  <span className="text-xs text-muted-foreground">База данных</span>
                </div>
                <span className="text-xs font-medium text-orange-600">Активна</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wifi className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-muted-foreground">API</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs font-medium text-green-600">Онлайн</span>
                </div>
              </div>
            </div>
          </div>

          {/* Статистика AI */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative">
                <MessageCircle className="h-4 w-4 text-green-500" />
                <Bot className="absolute -top-1 -right-1 h-2 w-2 text-emerald-600" />
              </div>
              <span className="text-sm font-semibold">WAI Analytics</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Обработано запросов</span>
                <span className="text-xs font-medium text-blue-600">1,247</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Документов в базе</span>
                <span className="text-xs font-medium text-green-600">3,856</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Время отклика</span>
                <span className="text-xs font-medium text-purple-600">0.8с</span>
              </div>
            </div>
          </div>

          {/* Кнопка выхода */}
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full hover-lift glass-effect border-0 bg-red-500/10 hover:bg-red-500/20 text-red-600 transition-all duration-300"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Выход из системы
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}