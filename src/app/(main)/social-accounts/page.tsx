"use client";

import { EmptyState, Table } from "@/components/elements";
import { TableSkeleton } from "@/components/skeletons";
import { createColumnHelper } from "@tanstack/react-table";
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FaFacebook, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";

const SocialAccounts = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 20;

  // Mock data - will be replaced with actual API call
  const isLoading = false;
  const socialAccounts = {
    data: {
      data: {
        accounts: [
          {
            id: "1",
            userEmail: "user@example.com",
            companyName: "Tech Corp",
            platform: "facebook",
            accountName: "Tech Corp Official",
            connectedAt: new Date().toISOString(),
            status: "active",
          },
        ],
        pagination: {
          total: 1,
          totalPages: 1,
          currentPage: 1,
        },
      },
    },
  };

  const info = useMemo(() => {
    return socialAccounts?.data?.data;
  }, [socialAccounts]);

  const columnHelper = createColumnHelper();

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "facebook":
        return <FaFacebook className="text-blue-600 text-xl" />;
      case "instagram":
        return <FaInstagram className="text-pink-600 text-xl" />;
      case "twitter":
        return <FaTwitter className="text-blue-400 text-xl" />;
      case "linkedin":
        return <FaLinkedin className="text-blue-700 text-xl" />;
      default:
        return null;
    }
  };

  const columns = [
    columnHelper.accessor((row: any) => "", {
      id: "platform",
      header: () => <span>Platform</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div className="flex items-center gap-2">
            {getPlatformIcon(value?.platform)}
            <span className="capitalize font-medium">{value?.platform}</span>
          </div>
        );
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "accountName",
      header: () => <span>Account Name</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return <div className="font-medium">{value?.accountName}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "userEmail",
      header: () => <span>User Email</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return <div className="text-sm">{value?.userEmail}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "companyName",
      header: () => <span>Company</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return <div className="font-medium">{value?.companyName}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "connectedAt",
      header: () => <span>Connected At</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div className="text-sm">
            {new Date(value?.connectedAt).toLocaleDateString()}
          </div>
        );
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "status",
      header: () => <span>Status</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return (
          <div
            className={`py-1 px-3 text-white text-xs rounded-full w-fit ${
              value?.status === "active"
                ? "bg-green-500"
                : value?.status === "expired"
                ? "bg-red-500"
                : "bg-yellow-500"
            }`}
          >
            {value?.status}
          </div>
        );
      },
    }),
  ];

  return (
    <section className="mx-auto sm:px-5 md:px-10 pb-5 xl:px-20 border-x border-[#E2E8F0] pt-7 md:mt-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card p-5 shadow-sm rounded-lg mx-4 mt-10"
      >
        <div className="flex items-center justify-between mb-5 md:px-4">
          <h1 className="font-bold text-lg md:text-xl text-foreground">
            Social Media Accounts
          </h1>
          <div className="text-sm text-muted-foreground">
            Total Accounts: {info?.pagination?.total || 0}
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : !info?.accounts || info?.accounts?.length < 1 ? (
          <EmptyState />
        ) : (
          <div>
            <div className="hidden md:block">
              <Table
                columns={columns}
                data={info?.accounts || []}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPage={info?.pagination?.totalPages}
                count={info?.pagination?.total}
              />
            </div>

            {/* Mobile View */}
            <div className="block md:hidden space-y-3">
              {info?.accounts.map((account: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="border px-4 py-4 rounded-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 mb-3">
                      {getPlatformIcon(account?.platform)}
                      <div>
                        <div className="font-semibold text-base">
                          {account?.accountName}
                        </div>
                        <div className="text-sm text-muted-foreground capitalize">
                          {account?.platform}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`py-1 px-3 text-white text-xs rounded-full ${
                        account?.status === "active"
                          ? "bg-green-500"
                          : account?.status === "expired"
                          ? "bg-red-500"
                          : "bg-yellow-500"
                      }`}
                    >
                      {account?.status}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Email:</span>{" "}
                      <span className="font-medium">{account?.userEmail}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Company:</span>{" "}
                      <span className="font-medium">
                        {account?.companyName}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Connected:</span>{" "}
                      <span>
                        {new Date(account?.connectedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default SocialAccounts;
