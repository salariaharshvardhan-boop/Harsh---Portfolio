import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

interface CharacterProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const Character: React.FC<CharacterProps> = ({ char, progress, range }) => {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return <motion.span style={{ opacity }}>{char}</motion.span>;
};

interface AnimatedTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const total = text.length;
  let index = 0;

  return (
    <p
      ref={containerRef}
      style={style}
      className={`text-center font-medium leading-relaxed ${className}`}
    >
      {text.split(/( )/).map((word, w) => {
        // Spaces stay as plain text so search engines and screen readers keep the words apart.
        if (word === ' ') {
          index++;
          return ' ';
        }
        return (
          <span key={w} className="inline-block whitespace-nowrap">
            {word.split('').map((char) => {
              const i = index++;
              const range: [number, number] = [i / total, Math.min(1, (i + 2) / total)];
              return <Character key={i} char={char} progress={scrollYProgress} range={range} />;
            })}
          </span>
        );
      })}
    </p>
  );
};

export default AnimatedText;
