"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState, Table } from "@/components/elements";
import { TableSkeleton } from "@/components/skeletons";
import { GetStatusBadge } from "@/components/widgets";
import { useGetFeedback } from "@/hooks/feedbackHooks";
import { createColumnHelper } from "@tanstack/react-table";
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { FeedbackDetailModal } from "@/components/sections/feedback";
import {
  FaCommentDots,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
} from "react-icons/fa";

const FEEDBACK_TYPE_LABELS: Record<string, string> = {
  general: "General",
  budget: "Budget",
  timeline: "Timeline",
  strategy: "Strategy",
  content: "Content",
};

const STATUS_FILTERS = [
  { value: "", label: "All Feedback" },
  { value: "pending", label: "Pending" },
  { value: "reviewed", label: "Reviewed" },
  { value: "resolved", label: "Resolved" },
  { value: "reopened", label: "Reopened" },
];

const FeedbackPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [data, setData] = useState<any>();
  const limit = 20;

  const { data: feedbackData, isLoading } = useGetFeedback({
    limit,
    page_no: currentPage,
    status: statusFilter || undefined,
  });

  const info = useMemo(() => {
    return feedbackData?.data?.data;
  }, [feedbackData]);

  const statusSummary = info?.statusSummary || {
    pending: 0,
    reviewed: 0,
    resolved: 0,
    reopened: 0,
  };

  const summaryCards = [
    {
      label: "Pending",
      count: statusSummary.pending,
      icon: <FaClock className="text-orange-500" />,
      bg: "bg-orange-50",
      border: "border-orange-200",
    },
    {
      label: "Reviewed",
      count: statusSummary.reviewed,
      icon: <FaCommentDots className="text-blue-500" />,
      bg: "bg-blue-50",
      border: "border-blue-200",
    },
    {
      label: "Resolved",
      count: statusSummary.resolved,
      icon: <FaCheckCircle className="text-green-500" />,
      bg: "bg-green-50",
      border: "border-green-200",
    },
    {
      label: "Reopened",
      count: statusSummary.reopened,
      icon: <FaExclamationCircle className="text-red-500" />,
      bg: "bg-red-50",
      border: "border-red-200",
    },
  ];

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor((row: any) => "", {
      id: "user",
      header: () => <span>User</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div>
            <div className="font-medium text-foreground">
              {value?.userName || "N/A"}
            </div>
            <div className="text-xs text-muted-foreground">{value?.userEmail}</div>
          </div>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "campaign",
      header: () => <span>Campaign</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div>
            <div className="font-medium text-sm">{value?.campaignName || "N/A"}</div>
            <div className="text-xs text-muted-foreground capitalize">
              {value?.campaignType?.replace(/_/g, " ")}
            </div>
          </div>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "mediaPlan",
      header: () => <span>Media Plan</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div className="font-medium text-sm max-w-[200px] truncate">
            {value?.mediaPlanTitle || "N/A"}
          </div>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "type",
      header: () => <span>Category</span>,
      cell: (info: any) => {
        const type = info?.row?.original?.feedbackType;
        return (
          <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-fuchsia-100 text-fuchsia-800">
            {FEEDBACK_TYPE_LABELS[type] || type || "General"}
          </span>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "comment",
      header: () => <span>Feedback</span>,
      cell: (info: any) => {
        const comment = info?.row?.original?.comment;
        return (
          <div className="max-w-[250px] truncate text-sm text-muted-foreground">
            {comment}
          </div>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "status",
      header: () => <span>Status</span>,
      cell: (info: any) => {
        const status = info?.row?.original?.status;
        return <GetStatusBadge status={status || "pending"} />;
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "date",
      header: () => <span>Date</span>,
      cell: (info: any) => {
        const date = info?.row?.original?.createdAt;
        return (
          <div className="text-xs text-muted-foreground">
            {date
              ? new Date(date).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "N/A"}
          </div>
        );
      },
    }),
    columnHelper.accessor((row: any) => "", {
      id: "actions",
      header: () => <span>Actions</span>,
      cell: (info: any) => {
        const rowData = info.row.original;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setData(rowData);
                    setIsOpen(true);
                  }}
                >
                  View details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    }),
  ];

  return (
    <section className="mx-auto sm:px-5 md:px-10 pb-5 xl:px-20 border-x border-[#E2E8F0] pt-7 md:mt-14">
      {/* Summary Cards */}
      <div className="mx-4 mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {summaryCards.map((card, i) => (
          <div
            key={i}
            onClick={() => {
              setStatusFilter(
                statusFilter === card.label.toLowerCase()
                  ? ""
                  : card.label.toLowerCase()
              );
              setCurrentPage(1);
            }}
            className={`${card.bg} border ${card.border} rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
              statusFilter === card.label.toLowerCase()
                ? "ring-2 ring-fuchsia-500"
                : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {card.count}
                </p>
              </div>
              <div className="text-2xl">{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Feedback Table */}
      <div className="bg-card p-5 shadow-sm rounded-lg mx-4">
        <div className="flex items-center justify-between mb-5 md:px-4">
          <h1 className="font-bold text-lg md:text-xl text-foreground">
            User Feedback
          </h1>
          <div className="flex items-center gap-2">
            {/* Status filter pills */}
            <div className="hidden md:flex items-center gap-1">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => {
                    setStatusFilter(filter.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    statusFilter === filter.value
                      ? "bg-fuchsia-900 text-white"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <FeedbackDetailModal
          open={isOpen}
          onClose={() => setIsOpen(false)}
          data={data}
        />

        {isLoading ? (
          <TableSkeleton />
        ) : info?.feedbacks?.length < 1 || !info?.feedbacks ? (
          <EmptyState />
        ) : (
          <div>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <Table
                columns={columns}
                data={info?.feedbacks}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPage={info?.pagination?.totalPages}
                count={info?.pagination?.total}
                onRowClick={(rowData: any) => {
                  setData(rowData);
                  setIsOpen(true);
                }}
              />
            </div>

            {/* Mobile Cards */}
            <div className="block md:hidden">
              {info?.feedbacks.map((feedback: any, i: number) => (
                <div
                  key={i}
                  className="border px-3 py-4 rounded-md mb-2 cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => {
                    setData(feedback);
                    setIsOpen(true);
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-semibold text-sm">
                        {feedback?.userName || feedback?.userEmail}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {feedback?.campaignName}
                      </div>
                    </div>
                    <GetStatusBadge status={feedback?.status || "pending"} />
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-fuchsia-100 text-fuchsia-800">
                      {FEEDBACK_TYPE_LABELS[feedback?.feedbackType] ||
                        "General"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {feedback?.createdAt
                        ? new Date(feedback.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {feedback?.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeedbackPage;
