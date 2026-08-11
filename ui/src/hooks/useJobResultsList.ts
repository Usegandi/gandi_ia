import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import { usePlatform } from "../contexts/PlatformContext";
import {
  DEFAULT_JOB_RESULTS_FILTERS,
  JobResultsFilters,
  buildJobResultsParams,
  countActiveFilters,
} from "../lib/jobResultsFilters";
import { JobResult } from "../types/jobResult";

interface ScraperConfigOption {
  id: number;
  name?: string;
  keywords?: string;
  is_archived?: boolean;
  results_count?: number;
}

interface ProfileOption {
  id: number;
  title: string;
}

interface UseJobResultsListOptions {
  isOpportunity?: boolean;
  errorMessage: string;
}

export function useJobResultsList({
  isOpportunity,
  errorMessage,
}: UseJobResultsListOptions) {
  const { config } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const defaultPageSize = isOpportunity
    ? config.pagination.opportunities_page_size
    : config.pagination.job_results_page_size;
  const [items, setItems] = useState<JobResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [configs, setConfigs] = useState<ScraperConfigOption[]>([]);
  const [profiles, setProfiles] = useState<ProfileOption[]>([]);
  
  const getInitialFilters = (): JobResultsFilters => {
    return {
      ...DEFAULT_JOB_RESULTS_FILTERS,
      configId: searchParams.get("configId") || "",
      profileId: searchParams.get("profileId") || "",
    };
  };

  const [filters, setFilters] = useState<JobResultsFilters>(getInitialFilters);
  const [appliedFilters, setAppliedFilters] = useState<JobResultsFilters>(getInitialFilters);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const hasActiveFilters = countActiveFilters(appliedFilters) > 0;

  const fetchItems = useCallback(
    async (pageNum: number, activeFilters: JobResultsFilters) => {
      try {
        setLoading(true);
        const params = buildJobResultsParams(activeFilters, pageNum, {
          opportunitiesOnly: isOpportunity === true,
        });
        const response = await api.get(`/profiles/job-results/?${params.toString()}`);
        if (response) {
          setItems(response.data.results ?? []);
          setTotalCount(response.data.count ?? 0);
          setPageSize(response.data.page_size ?? defaultPageSize);
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching job results:", err);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [defaultPageSize, errorMessage, isOpportunity]
  );

  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const [configsRes, profilesRes] = await Promise.all([
          api.get("/scrapers/configs/?for_results_filter=1"),
          api.get("/profiles/"),
        ]);
        setConfigs(configsRes.data);
        setProfiles(profilesRes.data);
      } catch (err) {
        console.error("Error fetching filter options:", err);
      }
    };
    loadFilterOptions();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedFilters((prev) => ({ ...prev, search: filters.search }));
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    fetchItems(page, appliedFilters);
  }, [page, appliedFilters, fetchItems]);

  const handleFiltersChange = (next: JobResultsFilters) => {
    setFilters(next);
    setPage(1);

    const nextParams = new URLSearchParams(searchParams);
    if (next.configId) nextParams.set("configId", next.configId);
    else nextParams.delete("configId");

    if (next.profileId) nextParams.set("profileId", next.profileId);
    else nextParams.delete("profileId");

    setSearchParams(nextParams, { replace: true });

    if (next.search === filters.search) setAppliedFilters(next);
  };

  const handleFiltersReset = () => {
    const resetFiltersObj = DEFAULT_JOB_RESULTS_FILTERS;
    setFilters(resetFiltersObj);
    setAppliedFilters(resetFiltersObj);
    setPage(1);
    
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("configId");
    nextParams.delete("profileId");
    setSearchParams(nextParams, { replace: true });
  };

  const refetch = () => fetchItems(page, appliedFilters);

  return {
    items,
    loading,
    error,
    configs,
    profiles,
    filters,
    appliedFilters,
    page,
    setPage,
    totalCount,
    totalPages,
    hasActiveFilters,
    handleFiltersChange,
    handleFiltersReset,
    refetch,
  };
}
