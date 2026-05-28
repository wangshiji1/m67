import { useState, useEffect, useRef } from 'react';

export const useCountUp = (
  target: number,
  duration: number = 2000,
  decimals: number = 0
) => {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
    startTimeRef.current = null;
    
    const startValue = 0;
    const endValue = target;
    
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (endValue - startValue) * easeOutQuart;
      
      setCount(Number(currentValue.toFixed(decimals)));
      
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };
    
    frameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [target, duration, decimals]);

  return count;
};

export const useCountUpDelayed = (
  target: number,
  duration: number = 2000,
  decimals: number = 0,
  delay: number = 0
) => {
  const [shouldStart, setShouldStart] = useState(false);
  const count = useCountUp(shouldStart ? target : 0, duration, decimals);

  useEffect(() => {
    const timer = setTimeout(() => setShouldStart(true), delay);
    return () => clearTimeout(timer);
  }, [target, delay]);

  return count;
};
