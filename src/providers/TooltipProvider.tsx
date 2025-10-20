import { createContext, useContext, useRef, useState } from "react";

type TooltipContextType = {
  activeTooltip: string | null;
  showTooltip: (id: string, isFocused: boolean) => void;
  hideTooltip: () => void;
};

const TooltipContext = createContext<TooltipContextType | null>(null);

export const TooltipProvider = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const showTimeout = useRef<number | null>(null);
  const graceTimeout = useRef<number | null>(null);
  const isWithinGracePeriod = useRef(false);
  const isTooltipShown = useRef(false);

  const showTooltip = (id: string, isFocused: boolean) => {
    if (showTimeout.current) clearTimeout(showTimeout.current);
    if (graceTimeout.current) clearTimeout(graceTimeout.current);

    isTooltipShown.current = false; // Halt tooltips from auto-populating

    if (isFocused) {
      // Show tooltip immediately if the element has focus
      setActiveTooltip(id);
      isTooltipShown.current = true;
    } else if (isWithinGracePeriod.current) {
      // Show instantly if grace period is active
      setActiveTooltip(id);
      isTooltipShown.current = true;
    } else {
      showTimeout.current = window.setTimeout(() => {
        setActiveTooltip(id);
        isTooltipShown.current = true;
      }, 600);
    }
  };

  const hideTooltip = () => {
    if (showTimeout.current) clearTimeout(showTimeout.current);

    setActiveTooltip(null);

    if (isTooltipShown.current) {
      isWithinGracePeriod.current = true;

      graceTimeout.current = window.setTimeout(() => {
        isWithinGracePeriod.current = false; // Grace period ends
      }, 100);
    }
  };

  return (
    <TooltipContext.Provider
      value={{ activeTooltip, showTooltip, hideTooltip }}
    >
      {children}
    </TooltipContext.Provider>
  );
};

export const useTooltip = () => {
  const context = useContext(TooltipContext);
  if (!context)
    throw new Error("useTooltip must be used within TooltipProvider");
  return context;
};
