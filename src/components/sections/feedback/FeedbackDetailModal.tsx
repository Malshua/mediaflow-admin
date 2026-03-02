"use client";
import React, { useState } from "react";
import { Modal } from "@/components/elements";
import { GetStatusBadge } from "@/components/widgets";
import { useUpdateFeedbackStatus } from "@/hooks/feedbackHooks";
import { useInvalidateFeedback } from "@/hooks/invalidateHooks";
import { toast } from "react-toastify";

const FEEDBACK_TYPE_LABELS: Record<string, string> = {
  general: "General",
  budget: "Budget",
  timeline: "Timeline",
  strategy: "Strategy",
  content: "Content",
};

const STATUS_ACTIONS = [
  { status: "reviewed", label: "Mark as Reviewed", color: "bg-blue-600 hover:bg-blue-700" },
  { status: "resolved", label: "Mark as Resolved", color: "bg-green-600 hover:bg-green-700" },
  { status: "reopened", label: "Reopen", color: "bg-orange-600 hover:bg-orange-700" },
];

const FeedbackDetailModal = ({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: any;
}) => {
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const { RefetchFeedback } = useInvalidateFeedback();

  const { mutate: UpdateStatus } = useUpdateFeedbackStatus({
    feedbackId: data?.id,
  });

  const handleStatusUpdate = (newStatus: string) => {
    setUpdatingStatus(newStatus);
    const payload: any = { status: newStatus };
    UpdateStatus(payload, {
      onSuccess: (response) => {
        setUpdatingStatus(null);
        toast.success(response?.data?.message || `Status updated to ${newStatus}`);
        RefetchFeedback();
        onClose();
      },
      onError: (error: any) => {
        setUpdatingStatus(null);
        toast.error(error?.response?.data?.message || "Failed to update status");
      },
    });
  };

  if (!data) return null;

  return (
    <Modal open={open} openModal={onClose} backgroundColor="bg-card">
      <div className="sm:w-[36rem] p-5 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Feedback Details</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Submitted{" "}
              {data?.createdAt
                ? new Date(data.createdAt).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "N/A"}
            </p>
          </div>
          <GetStatusBadge status={data?.status || "pending"} />
        </div>

        {/* User Info */}
        <div className="bg-muted rounded-lg p-4 mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">User</h3>
          <p className="font-medium text-foreground">{data?.userName || "N/A"}</p>
          <p className="text-sm text-muted-foreground">{data?.userEmail}</p>
        </div>

        {/* Campaign & Plan Info */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-purple-700 mb-1">Campaign</h3>
            <p className="font-medium text-foreground text-sm">{data?.campaignName || "N/A"}</p>
            {data?.campaignType && (
              <p className="text-xs text-muted-foreground capitalize mt-0.5">
                {data.campaignType.replace(/_/g, " ")}
              </p>
            )}
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-700 mb-1">Media Plan</h3>
            <p className="font-medium text-foreground text-sm">{data?.mediaPlanTitle || "N/A"}</p>
          </div>
        </div>

        {/* Feedback Type */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Category</h3>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-fuchsia-100 text-fuchsia-800">
            {FEEDBACK_TYPE_LABELS[data?.feedbackType] || data?.feedbackType || "General"}
          </span>
        </div>

        {/* Feedback Comment */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Feedback</h3>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-foreground whitespace-pre-wrap">{data?.comment}</p>
          </div>
        </div>

        {/* Suggestions (if any) */}
        {data?.suggestions && Object.keys(data.suggestions).length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Suggestions</h3>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <pre className="text-sm text-foreground whitespace-pre-wrap">
                {JSON.stringify(data.suggestions, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Status Actions */}
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Update Status</h3>
          <div className="flex flex-wrap gap-2">
            {STATUS_ACTIONS.filter((action) => action.status !== data?.status).map(
              (action) => (
                <button
                  key={action.status}
                  onClick={() => handleStatusUpdate(action.status)}
                  disabled={updatingStatus !== null}
                  className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${action.color} disabled:opacity-50 transition-colors`}
                >
                  {updatingStatus === action.status ? "Updating..." : action.label}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default FeedbackDetailModal;
