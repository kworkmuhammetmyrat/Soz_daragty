import { useEffect, useState } from 'react';

export const useCountdown = (
  active: boolean,
  startedAt: string | null,
  onTimeout: () => void
) => {
  const [timeRemaining, setTimeRemaining] = useState(16);

  useEffect(() => {
    if (!active || !startedAt) {
      setTimeRemaining(16);
      return;
    }

    const calculateRemaining = () => {
      const elapsed = (Date.now() - new Date(startedAt).getTime()) / 1000;
      const remaining = 16 - elapsed;
      if (remaining <= 0) {
        onTimeout();
        setTimeRemaining(0);
      } else {
        setTimeRemaining(Math.max(0, Math.ceil(remaining)));
      }
    };

    calculateRemaining(); // İlk anda doğru değeri göster

    const interval = setInterval(calculateRemaining, 250); // Daha akıcı olsun diye 250ms

    return () => clearInterval(interval);
  }, [active, startedAt, onTimeout]);

  return timeRemaining;
};  