import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Eye, EyeOff, Bot, Zap, Lock, User, ArrowRight, Sparkles, 
  Database, MessageSquare, MessageCircle, Key, CheckCircle, TrendingUp,
  Shield, Cpu, FileText, Phone, Brain
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
import { useSimpleAuthStore } from '../lib/store';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { setIsAuthenticated } = useSimpleAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Симуляция задержки
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (username === 'beka' && password === '2123') {
      setIsAuthenticated(true);
      toast.success('Добро пожаловать в WAI!');
    } else {
      toast.error('Неверный логин или пароль');
    }
    
    setIsLoading(false);
  };

  const features = [
    {
      icon: MessageCircle,
      title: "WhatsApp автоматизация",
      description: "Создавайте умных ботов для WhatsApp с искусственным интеллектом",
      image: "https://images.unsplash.com/photo-1523961131990-5ea7c61b2107?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwZGF0YSUyMGFuYWx5c2lzfGVufDF8fHx8MTc1ODc4MTI1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Bot,
      title: "Умные диалоги",
      description: "Обучайте ИИ на ваших документах для интеллектуального общения с клиентами",
      image: "https://images.unsplash.com/photo-1725798451557-fc60db3eb6a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGF0Ym90JTIwY29udmVyc2F0aW9uJTIwaW50ZXJmYWNlfGVufDF8fHx8MTc1ODgyOTQ5Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Database,
      title: "База знаний",
      description: "Загружайте документы и создавайте интеллектуальную базу знаний для бота",
      image: "https://images.unsplash.com/photo-1640780226399-98c0a36877ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2N1bWVudCUyMG1hbmFnZW1lbnQlMjBkYXRhYmFzZXxlbnwxfHx8fDE3NTg4Mjk0OTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Key,
      title: "API интеграции",
      description: "Подключайте внешние сервисы и управляйте API ключами безопасно",
      image: "https://images.unsplash.com/photo-1758522964483-4c92775a83b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcGklMjBpbnRlZ3JhdGlvbiUyMHRlY2hub2xvZ3l8ZW58MXx8fHwxNzU4Nzg2NjM4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      color: "from-orange-500 to-red-500"
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Анимированный фон */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-emerald-50/30 to-teal-50/50 dark:from-slate-900/50 dark:via-green-900/30 dark:to-emerald-900/50" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-gradient-to-r from-teal-400/20 to-cyan-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative flex min-h-screen">
        {/* Левая колонка - Демонстрация возможностей */}
        <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-center p-8 xl:p-12">
          {/* Логотип и заголовок */}
          <motion.div 
            className="mb-12"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <motion.div 
                className="relative w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="relative">
                  <MessageCircle className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                    <Bot className="h-3 w-3 text-green-600" />
                  </div>
                </div>
                <motion.div
                  className="absolute -top-2 -left-2"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <Phone className="h-4 w-4 text-emerald-300" />
                </motion.div>
                <Sparkles className="absolute -bottom-1 -right-1 h-4 w-4 text-emerald-400 animate-bounce" />
              </motion.div>
              
              <div>
                <h1 className="text-4xl xl:text-5xl font-bold text-gradient mb-2">
                  WAI
                </h1>
                <p className="text-xl text-muted-foreground">
                  WhatsApp + AI платформа
                </p>
              </div>
            </div>
            
            <p className="text-lg text-muted-foreground max-w-md">
              Создавайте умных WhatsApp ботов с искусственным интеллектом для автоматизации бизнеса
            </p>
          </motion.div>

          {/* Возможности */}
          <div className="space-y-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="group"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1, duration: 0.6 }}
                whileHover={{ x: 10 }}
              >
                <div className="flex items-start gap-6">
                  <div className="relative">
                    <ImageWithFallback
                      src={feature.image}
                      alt={feature.title}
                      className="w-20 h-20 rounded-2xl object-cover shadow-lg group-hover:shadow-xl transition-all duration-300"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-20 rounded-2xl group-hover:opacity-30 transition-opacity duration-300`} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <feature.icon className="h-8 w-8 text-white drop-shadow-lg" />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-solid transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Статистика */}
          <motion.div 
            className="mt-12 grid grid-cols-3 gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            {[
              { icon: MessageCircle, label: "Чатов", value: "2,854", color: "text-green-500" },
              { icon: Bot, label: "Ботов", value: "147", color: "text-emerald-500" },
              { icon: TrendingUp, label: "Успешность", value: "96.8%", color: "text-purple-500" }
            ].map((stat, index) => (
              <div key={stat.label} className="text-center">
                <div className="flex justify-center mb-2">
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Правая колонка - Форма входа */}
        <div className="w-full lg:w-1/2 xl:w-2/5 flex flex-col justify-center p-8">
          <div className="w-full max-w-md mx-auto">
            {/* Логотип для мобильной версии */}
            <motion.div 
              className="text-center mb-8 lg:hidden"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div 
                className="relative mx-auto mb-6 w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="relative">
                  <MessageCircle className="h-10 w-10 text-white" />
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                    <Bot className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <motion.div
                  className="absolute -top-2 -left-2"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <Phone className="h-5 w-5 text-emerald-300" />
                </motion.div>
                <Sparkles className="absolute -bottom-1 -right-1 h-4 w-4 text-emerald-400 animate-bounce" />
              </motion.div>
              
              <motion.h1 
                className="text-4xl font-bold text-gradient mb-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                WAI
              </motion.h1>
              
              <motion.p 
                className="text-muted-foreground text-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                WhatsApp + AI платформа
              </motion.p>
            </motion.div>

            {/* Заголовок формы */}
            <motion.div 
              className="text-center mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <h2 className="text-3xl font-bold mb-2">Добро пожаловать!</h2>
              <p className="text-muted-foreground">
                Войдите в систему для доступа к вашей панели управления
              </p>
            </motion.div>

            {/* Форма входа */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <Card className="glass-effect border-0 backdrop-blur-xl shadow-2xl">
                <CardContent className="p-8">
                  <form onSubmit={handleLogin} className="space-y-6">
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6, duration: 0.5 }}
                    >
                      <Label htmlFor="username" className="text-sm font-semibold flex items-center gap-2">
                        <User className="h-4 w-4 text-blue-500" />
                        Имя пользователя
                      </Label>
                      <div className="relative">
                        <Input
                          id="username"
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="Введите ваше имя"
                          required
                          className="glass-effect border-0 pl-4 pr-4 py-3 focus:ring-2 focus:ring-blue-500/50 transition-all duration-300"
                        />
                      </div>
                    </motion.div>

                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7, duration: 0.5 }}
                    >
                      <Label htmlFor="password" className="text-sm font-semibold flex items-center gap-2">
                        <Lock className="h-4 w-4 text-purple-500" />
                        Пароль
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Введите ваш пароль"
                          required
                          className="glass-effect border-0 pl-4 pr-12 py-3 focus:ring-2 focus:ring-purple-500/50 transition-all duration-300"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 hover:bg-transparent"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8, duration: 0.5 }}
                    >
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full hover-lift bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 py-3"
                      >
                        {isLoading ? (
                          <motion.div 
                            className="flex items-center gap-2"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            >
                              <Brain className="h-4 w-4" />
                            </motion.div>
                            Подключение к WAI...
                          </motion.div>
                        ) : (
                          <div className="flex items-center gap-2">
                            Войти в систему
                            <ArrowRight className="h-4 w-4" />
                          </div>
                        )}
                      </Button>
                    </motion.div>
                  </form>

                  {/* Декоративные элементы */}
                  <motion.div 
                    className="mt-8 pt-6 border-t border-border/20"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9, duration: 0.5 }}
                  >
                    <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span>AI Готов</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                        <span>Система активна</span>
                      </div>
                    </div>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Дополнительная информация */}
            <motion.div 
              className="mt-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.6 }}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">
                  Безопасная WhatsApp + AI интеграция
                </span>
              </div>
              
              {/* Дополнительные возможности для мобильной версии */}
              <div className="lg:hidden mt-6 grid grid-cols-2 gap-4 text-center">
                <div className="p-3 glass-effect rounded-lg">
                  <MessageCircle className="h-6 w-6 text-green-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">WhatsApp</p>
                </div>
                <div className="p-3 glass-effect rounded-lg">
                  <Bot className="h-6 w-6 text-emerald-500 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">ИИ Боты</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}