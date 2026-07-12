import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[2rem] border border-white/50 bg-white/70 backdrop-blur-md shadow-[0_8px_32px_-12px_rgba(200,100,120,0.15)] overflow-hidden relative",
        className
      )}
      {...props}
    />
  );
}
