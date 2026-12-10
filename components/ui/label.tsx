import * as React from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        // Grafene-portfolio authsubtitle style: VT323 font, responsive sizing
        "block text-white select-none mb-1 leading-none",
        "font-[var(--font-vt323)] tracking-wide",
        "text-base sm:text-lg md:text-xl lg:text-2xl",
        className
      )}
      {...props}
    />
  )
);
Label.displayName = "Label";
