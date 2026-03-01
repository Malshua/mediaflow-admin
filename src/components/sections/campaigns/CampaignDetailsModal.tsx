import { motion } from "framer-motion";
import {
  FiX,
  FiCalendar,
  FiUser,
  FiBriefcase,
  FiInfo,
  FiLayers,
  FiDollarSign,
  FiCheck,
} from "react-icons/fi";
import { useState } from "react";
import { useUpdateCampaignStatus } from "@/hooks/campaignHooks";
import { toast } from "react-toastify";

const STATUS_OPTIONS = [
  { value: "active", label: "Active", color: "bg-green-500" },
  { value: "pending", label: "Pending", color: "bg-amber-500" },
  { value: "paused", label: "Paused", color: "bg-gray-400" },
  { value: "ended", label: "Ended", color: "bg-red-500" },
];

function CampaignDetailsModal({ open, onClose, data }: any) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const updateStatus = useUpdateCampaignStatus();

  if (!open) return null;

  const currentStatus = selectedStatus ?? data.status;

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === data.status && !selectedStatus) return;
    setSelectedStatus(newStatus);

    updateStatus.mutate(
      { campaignId: data.id, status: newStatus },
      {
        onSuccess: (res: any) => {
          toast.success(res?.data?.message || `Status changed to ${newStatus}`);
          data.status = newStatus; // Update local reference
          setSelectedStatus(null);
        },
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message || "Failed to update status"
          );
          setSelectedStatus(null);
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        className="
          bg-card shadow-2xl rounded-2xl p-6 w-[90%] 
          lg:w-[60%] max-h-[90vh] overflow-y-auto border border-border
        "
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-lg md:text-2xl font-bold text-foreground flex items-center gap-2">
            <FiLayers className="text-indigo-500" />
            Campaign Details
          </h1>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-accent transition"
          >
            <FiX className="text-xl text-muted-foreground" />
          </button>
        </div>

        {/* Campaign Name */}
        <div className="mb-6">
          <h2 className="text-sm md:text-lg font-semibold text-foreground flex items-start gap-2">
            <FiInfo className="text-blue-500 translate-y-1.5 text-xl" />
            {data.campaignName}
          </h2>
          <p className="text-xs sm:text-sm translate-x-3 md:text-base text-muted-foreground mt-1">
            {data.campaignDescription}
          </p>
        </div>

        {/* Grid Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Type */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Campaign Type</p>
              <p className="font-semibold text-foreground flex items-center gap-2">
                <FiBriefcase className="text-amber-500" />
                {data.campaignType?.replace(/_/g, " ")}
              </p>
            </div>

            {/* Primary Goal */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Primary Goal</p>
              <p className="font-semibold text-foreground flex items-center gap-2">
                🎯 {data.primaryGoal?.replace(/_/g, " ")}
              </p>
            </div>

            {/* Budget */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="font-semibold text-foreground flex items-center gap-2">
                <FiDollarSign className="text-green-600" />₦
                {Number(data.totalBudget).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Dates */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Campaign Duration</p>
              <p className="font-semibold flex items-center gap-2 text-foreground">
                <FiCalendar className="text-purple-500" />
                {new Date(data.startDate).toLocaleDateString()} —{" "}
                {new Date(data.endDate).toLocaleDateString()}
              </p>
            </div>

            {/* Created By */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Created By</p>
              <p className="font-semibold flex items-center gap-2 text-foreground">
                <FiUser className="text-teal-500" />
                {data.userEmail}
              </p>
            </div>

            {/* Company */}
            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm text-muted-foreground">Company</p>
              <p className="font-semibold flex items-center gap-2 text-foreground">
                🏢 {data.companyName} — {data.industry}
              </p>
            </div>
          </div>
        </div>

        {/* Status Section */}
        <div className="mt-8 p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl border border-indigo-200 dark:border-indigo-700">
          <h3 className="font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-2 mb-3">
            📌 Status Overview
          </h3>

          {/* Campaign Status — interactive buttons */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Campaign Status</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const isActive = currentStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleStatusChange(opt.value)}
                    disabled={updateStatus.isPending}
                    className={`
                      flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                      transition-all border
                      ${
                        isActive
                          ? "border-indigo-500 bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-200 ring-2 ring-indigo-300 dark:ring-indigo-600"
                          : "border-border bg-card text-muted-foreground hover:border-indigo-300 hover:text-foreground"
                      }
                      disabled:opacity-50
                    `}
                  >
                    <span className={`w-2 h-2 rounded-full ${opt.color}`} />
                    {opt.label}
                    {isActive && <FiCheck className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
              {updateStatus.isPending && (
                <span className="text-xs text-muted-foreground self-center ml-1">
                  Updating...
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Admin Approval</p>
              <p className="font-semibold capitalize">
                {data.adminApprovalStatus}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">User Approval</p>
              <p className="font-semibold capitalize">
                {data.userApprovalStatus?.replace(/_/g, " ")}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default CampaignDetailsModal;
