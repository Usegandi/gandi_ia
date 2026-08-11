import React, { ReactNode } from "react";
import DashboardLayout from "../dashboard/DashboardLayout";
import PageLayout, { PageMaxWidth } from "./PageLayout";
import PageLoading from "./PageLoading";

interface AppPageProps {
  children?: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  backTo?: string;
  onBack?: () => void;
  backLabel?: string;
  icon?: ReactNode;
  tone?: "default" | "light";
  maxWidth?: PageMaxWidth;
  variant?: "default" | "gradient";
  showHeader?: boolean;
  animated?: boolean;
  loading?: boolean;
  loadingMessage?: string;
  className?: string;
  contentClassName?: string;
  overlay?: ReactNode;
}

/** Dashboard shell + consistent page layout. */
const AppPage: React.FC<AppPageProps> = ({
  children,
  loading = false,
  loadingMessage,
  overlay,
  ...layoutProps
}) => (
  <DashboardLayout>
    {loading ? (
      <PageLoading message={loadingMessage} />
    ) : (
      <PageLayout {...layoutProps}>{children}</PageLayout>
    )}
    {overlay}
  </DashboardLayout>
);

export default AppPage;
