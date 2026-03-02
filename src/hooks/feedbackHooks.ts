import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuthActions";
import { serverRequest } from "@/utilities/serverRequest";

export const useGetFeedback = ({
  status,
  page_no,
  limit,
}: {
  page_no?: number;
  limit?: number;
  status?: string;
}) => {
  const { token } = useAuth();
  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/feedback?page=${
    page_no || 1
  }&limit=${limit || 20}${status ? `&status=${status}` : ""}`;

  const query = useQuery({
    queryKey: ["admin-feedback", page_no, status],
    queryFn: () => serverRequest(token).get(endpoint),
    refetchOnWindowFocus: false,
  });

  return query;
};

export const useUpdateFeedbackStatus = ({
  feedbackId,
}: {
  feedbackId: string | undefined;
}) => {
  const { token } = useAuth();
  const endpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/feedback/${feedbackId}`;
  const mutation = useMutation({
    mutationFn: (data) => serverRequest(token).patch(endpoint, data),
  });

  return mutation;
};
