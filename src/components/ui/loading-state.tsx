import { motion } from 'motion/react';
import { Loader2, Sparkles } from 'lucide-react';

interface LoadingStateProps {
  title?: string;
  description?: string;
  className?: string;
}

export function LoadingState({ 
  title = 'Загрузка...', 
  description = 'Пожалуйста, подождите',
  className = ''
}: LoadingStateProps) {
  return (
    <motion.div 
      className={`flex flex-col items-center justify-center py-16 ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Анимированный спиннер */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-lg opacity-30 animate-pulse-glow" />
        <div className="relative bg-gradient-to-r from-blue-500 to-purple-500 rounded-full p-4">
          <Loader2 className="h-8 w-8 text-white animate-spin" />
        </div>
        <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-400 animate-bounce" />
      </div>
      
      {/* Текстовая информация */}
      <motion.h3 
        className="text-xl font-semibold text-gradient mb-2"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {title}
      </motion.h3>
      
      <p className="text-muted-foreground text-center max-w-md">
        {description}
      </p>
      
      {/* Анимированные точки */}
      <div className="flex space-x-2 mt-4">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-blue-500 rounded-full"
            animate={{ 
              scale: [1, 1.5, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ 
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.2
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export function SkeletonCard() {
  return (
    <motion.div 
      className="glass-effect rounded-lg p-6 animate-pulse"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg animate-shimmer" />
          <div className="space-y-2">
            <div className="w-32 h-4 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
            <div className="w-24 h-3 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
          </div>
        </div>
        <div className="w-16 h-8 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
      </div>
      
      <div className="space-y-3">
        <div className="w-full h-3 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
        <div className="w-3/4 h-3 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
        <div className="w-1/2 h-3 bg-gradient-to-r from-gray-300 to-gray-400 rounded animate-shimmer" />
      </div>
    </motion.div>
  );
}