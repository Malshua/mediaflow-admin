import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuthActions";
import {
  serverRequest,
  serverRequestFormData,
} from "@/utilities/serverRequest";

export const useGetCampaigns = ({
  status,
  page_no,
  limit,
  searchText,
}: {
  page_no?: number;
  limit?: number;
  searchText?: string;
  status?: string;
}) => {
  const { token } = useAuth();

  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/campaigns?page=${
    page_no || 1
  }&limit=${limit || 40}${searchText ? `&search=${searchText}` : ""}${
    status ? `&status=${status}` : ""
  }`;
  const query = useQuery({
    queryKey: ["campaigns", page_no, status],
    queryFn: () => serverRequest(token).get(endpoint),
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  return query;
};

// Update campaign status (active/pending/paused/ended)
export const useUpdateCampaignStatus = () => {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      campaignId,
      status,
    }: {
      campaignId: string;
      status: string;
    }) => {
      const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/campaigns/${campaignId}/status`;
      return serverRequest(token).patch(endpoint, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });
};
