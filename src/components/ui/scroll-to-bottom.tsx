import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './button';

interface ScrollToBottomProps {
  threshold?: number;
  smooth?: boolean;
  className?: string;
  containerRef?: React.RefObject<HTMLElement>;
}

export function ScrollToBottom({ 
  threshold = 100, 
  smooth = true, 
  className = '',
  containerRef 
}: ScrollToBottomProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = containerRef?.current || window;
    const target = containerRef?.current || document.documentElement;

    const toggleVisibility = () => {
      const scrollHeight = target.scrollHeight;
      const scrollTop = containerRef?.current ? containerRef.current.scrollTop : window.pageYOffset;
      const clientHeight = containerRef?.current ? containerRef.current.clientHeight : window.innerHeight;
      
      // Show button if user is not near the bottom
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - threshold;
      setIsVisible(!isNearBottom && scrollHeight > clientHeight);
    };

    const handleScroll = () => {
      toggleVisibility();
    };

    // Check initial state
    toggleVisibility();

    if (containerRef?.current) {
      containerRef.current.addEventListener('scroll', handleScroll);
    } else {
      window.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (containerRef?.current) {
        containerRef.current.removeEventListener('scroll', handleScroll);
      } else {
        window.removeEventListener('scroll', handleScroll);
      }
    };
  }, [threshold, containerRef]);

  const scrollToBottom = () => {
    if (containerRef?.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    } else {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.2 }}
          className={`fixed bottom-6 right-6 z-50 ${className}`}
        >
          <Button
            onClick={scrollToBottom}
            size="sm"
            className="w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 hover-lift group"
          >
            <motion.div
              animate={{ y: [0, 3, 0] }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="group-hover:scale-110 transition-transform duration-200"
            >
              <ChevronDown className="h-5 w-5" />
            </motion.div>
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}