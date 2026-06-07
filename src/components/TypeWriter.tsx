import { useState, useEffect } from 'react';

interface Props {
  texts: string[];
  className?: string;
  speed?: number;
  deleteSpeed?: number;
  delay?: number;
}

export default function TypeWriter({
  texts,
  className = '',
  speed = 80,
  deleteSpeed = 40,
  delay = 2000,
}: Props) {
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!texts.length) return;

    const target = texts[currentIndex] || '';
    const shouldPause = !isDeleting && currentText.length === target.length;
    const timeoutMs = shouldPause ? delay : isDeleting ? deleteSpeed : speed;

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (currentText.length < target.length) {
          setCurrentText(target.slice(0, currentText.length + 1));
        } else {
          setIsDeleting(true);
        }
        return;
      }

      if (currentText.length > 0) {
        setCurrentText(currentText.slice(0, -1));
      } else {
        setIsDeleting(false);
        setCurrentIndex((currentIndex + 1) % texts.length);
      }
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [currentText, isDeleting, currentIndex, texts, speed, deleteSpeed, delay]);

  return (
    <span className={className}>
      {currentText}
      <span className="animate-blink text-blue-400">|</span>
    </span>
  );
}
