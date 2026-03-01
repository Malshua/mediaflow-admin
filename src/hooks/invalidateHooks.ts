import { useQueryClient } from "@tanstack/react-query";

export const useInvalidateMedia = () => {
  const queryClient = useQueryClient();

  const RefetchMediaPlan = () => {
    queryClient.invalidateQueries({ queryKey: ["media-plans"] });
  };

  return { RefetchMediaPlan };
};

export const useInvalidateFeedback = () => {
  const queryClient = useQueryClient();

  const RefetchFeedback = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-feedback"] });
  };

  return { RefetchFeedback };
};
