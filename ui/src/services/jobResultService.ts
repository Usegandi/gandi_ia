import api from "./api";

export async function convertToOpportunity(id: number) {
  const { data } = await api.post(`/profiles/job-results/${id}/convert/`);
  return data;
}

export async function revertOpportunity(id: number) {
  const { data } = await api.delete(`/profiles/job-results/${id}/convert/`);
  return data;
}

export async function bulkDeleteJobResults(ids: number[]) {
  const { data } = await api.post("/profiles/job-results/bulk/", { action: "delete", ids });
  return data;
}

export async function convertManyToOpportunity(ids: number[]) {
  return Promise.all(ids.map(convertToOpportunity));
}

export async function revertManyOpportunities(ids: number[]) {
  return Promise.all(ids.map(revertOpportunity));
}
