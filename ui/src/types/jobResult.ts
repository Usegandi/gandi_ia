export interface JobResult {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  match_score: number;
  created_at: string;
  source_url: string;
  contact_phone: string;
  contact_email: string;
  contact_website: string;
  contact_address: string;
  is_opportunity: boolean;
}

export type DashboardJobResult = Pick<
  JobResult,
  "id" | "title" | "company" | "location" | "match_score" | "created_at"
> & { profile_title?: string };
