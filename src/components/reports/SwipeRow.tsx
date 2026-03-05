import { useRef, useState, type ReactNode } from "react";

const DELETE_THRESHOLD = 80;

interface SwipeRowProps {
  children: ReactNode;
  onDelete: () => void;
}

export function SwipeRow({ children, onDelete }: SwipeRowProps) {
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const locked = useRef(false); // locks axis after first move
  const isHorizontal = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    locked.current = false;
    isHorizontal.current = false;
    setSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!swiping) return;
    const dx = e.touches[0].clientX - startX.current;
    const dy = e.touches[0].clientY - startY.current;

    if (!locked.current) {
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        locked.current = true;
        isHorizontal.current = Math.abs(dx) > Math.abs(dy);
      }
      return;
    }

    if (!isHorizontal.current) return;

    // Only allow left swipe
    const clampedDx = Math.min(0, dx);
    setOffset(clampedDx);
  };

  const handleTouchEnd = () => {
    setSwiping(false);
    if (offset < -DELETE_THRESHOLD) {
      // Animate off screen then delete
      setOffset(-window.innerWidth);
      setTimeout(onDelete, 200);
    } else {
      setOffset(0);
    }
  };

  const absOffset = Math.abs(offset);
  const pastThreshold = absOffset > DELETE_THRESHOLD;

  return (
    <div className="relative overflow-hidden">
      {/* Red background */}
      <div
        className="absolute inset-0 flex items-center justify-end px-6"
        style={{
          backgroundColor: pastThreshold
            ? "hsl(0 84% 50%)"
            : "hsl(0 84% 60%)",
        }}
      >
        <span
          className="text-white text-sm font-semibold"
          style={{ opacity: Math.min(1, absOffset / 60) }}
        >
          Delete
        </span>
      </div>
      {/* Content */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateX(${offset}px)`,
          transition: swiping ? "none" : "transform 200ms ease-out",
        }}
        className="relative bg-card"
      >
        {children}
      </div>
    </div>
  );
}
