import React from "react";
import { Loader2 } from "lucide-react";

interface PageLoadingProps {
  message?: string;
}

/** Centered loading state inside the dashboard shell. */
const PageLoading: React.FC<PageLoadingProps> = ({ message }) => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
    <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
    {message && <p className="text-slate-500 font-medium">{message}</p>}
  </div>
);

export default PageLoading;
