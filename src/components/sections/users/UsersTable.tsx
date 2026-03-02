"use client";

import {
  EmptyState,
  SearchWidget,
  StatusSelect,
  Table,
} from "@/components/elements";
import { TableSkeleton } from "@/components/skeletons";
import { GetStatusBadge } from "@/components/widgets";
import { useGetUsers } from "@/hooks/userHooks";
import { createColumnHelper } from "@tanstack/react-table";
import React, { useMemo, useState } from "react";
import UserDetailsModal from "./UserDetailsModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { GoPlusCircle } from "react-icons/go";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { AdminRoutes } from "@/constants/AdminRoutes";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiBriefcase } from "react-icons/fi";

const UsersTable = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<any>();
  const pathname = usePathname();
  const firstRoute = pathname.split("/")[1] || "";
  const limit = 20;

  const { watch, control } = useForm();
  const watched = watch("status")?.value;

  const Correct = firstRoute === "users";

  const { data: users, isLoading } = useGetUsers({
    limit,
    page_no: currentPage,
  });

  const info = useMemo(() => {
    return users?.data?.data;
  }, [users]);

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor((row: any) => "", {
      id: "name",
      header: () => <span>Name</span>,
      cell: (info: any) => {
        const value = info?.row?.original;

        return <div className="font-medium">{value?.fullName}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "acct status",
      header: () => <span>Acct Status</span>,
      cell: (info: any) => {
        const status = info?.row?.original?.detailsSubmitted;
        return (
          <div className={`py-1 px-2.5 text-white text-xs rounded w-fit`}>
            {<GetStatusBadge status={status ? "active" : "inactive"} />}
          </div>
        );
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "email",
      header: () => <span>Email</span>,
      cell: (info: any) => {
        const email = info?.row?.original?.email;
        return <div className="font-medium">{email}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "industry",
      header: () => <span>industry</span>,
      cell: (info: any) => {
        const value = info?.row?.original;
        return <div>{value?.industry}</div>;
      },
    }),

    columnHelper.accessor((row: any) => "", {
      id: "actions",
      header: () => <span>Actions</span>,
      cell: (info: any) => {
        const data = info.row.original;
        return (
          <Link
            href={`${AdminRoutes?.USERS}/${data?.id}`}
            className="text-[#A1238E] font-medium underline cursor-default hover:text-[#59044c]"
          >
            View Details
          </Link>
        );
      },
    }),
  ];

  return (
    <section
      className={`mx-auto ${
        Correct
          ? "sm:px-5 md:px-10 xl:px-20 border-x border-[#E2E8F0] pt-7 md:mt-14"
          : ""
      } pb-5 `}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`bg-card ${
          Correct ? "p-5 mx-4 mt-10 shadow-sm rounded-lg" : ""
        }  `}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`flex flex-col ${Correct ? "mb-5 md:px-4" : ""}`}
        >
          <h1 className="font-bold text-lg md:text-xl text-foreground">
            User Management
          </h1>
          <p className="text-[10px] sm:text-sm text-muted-foreground">
            Manage users, view profiles and perform administrative actions
          </p>
          <div>
            <UserDetailsModal
              open={isOpen}
              onClose={() => setIsOpen(false)}
              data={data}
            />
          </div>
        </motion.div>

        {/* Stats Summary */}
        {info?.pagination?.total && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 md:px-4"
          >
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-600 font-medium mb-1">Total Users</p>
              <p className="text-2xl font-bold text-blue-700">{info?.pagination?.total || 0}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <p className="text-xs text-green-600 font-medium mb-1">Active</p>
              <p className="text-2xl font-bold text-green-700">
                {info?.users?.filter((u: any) => u.detailsSubmitted).length || 0}
              </p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
              <p className="text-xs text-yellow-600 font-medium mb-1">Inactive</p>
              <p className="text-2xl font-bold text-yellow-700">
                {info?.users?.filter((u: any) => !u.detailsSubmitted).length || 0}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <p className="text-xs text-purple-600 font-medium mb-1">Industries</p>
              <p className="text-2xl font-bold text-purple-700">
                {new Set(info?.users?.map((u: any) => u.industry).filter(Boolean)).size || 0}
              </p>
            </div>
          </motion.div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 mb-3">
          <div className="flex items-center py-4 w-full md:w-[50%]">
            <SearchWidget
              placeholder="Search users by email or name.."
              searchText={searchValue}
              setSearchText={setSearchValue}
            />
          </div>

          <div className="text-xs font-medium p-1 border-dashed border rounded w-fit flex items-center gap-3">
            <div className="sm:w-40">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <StatusSelect
                    options={[]}
                    leftIcon={<GoPlusCircle />}
                    icon={3}
                    placeholder="Status"
                    {...field}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <div></div>
        {isLoading ? (
          <TableSkeleton />
        ) : info?.users?.length < 1 ? (
          <EmptyState />
        ) : (
          <div>
            <div className="hidden md:block">
              <Table
                columns={columns}
                data={info?.users}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPage={info?.pagination?.totalPages}
                count={info?.pagination?.total}
              />
            </div>
            <div className="block md:hidden space-y-3">
              {info?.users.map((ro: any, i: number) => {
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    whileHover={{ scale: 1.01 }}
                    className="border border-border px-4 py-4 rounded-xl bg-card shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      setData(ro);
                      setIsOpen(true);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Name */}
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-10 h-10 bg-gradient-to-tr from-purple-950 via-fuchsia-900 to-purple-800 rounded-full flex items-center justify-center">
                            <FiUser className="text-white text-lg" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-base text-foreground">
                              {ro?.fullName || "N/A"}
                            </h3>
                            <p className="text-xs text-muted-foreground capitalize">
                              {ro?.position || "No position"}
                            </p>
                          </div>
                        </div>

                        {/* Email */}
                        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                          <FiMail className="text-muted-foreground" />
                          <span className="truncate">{ro?.email}</span>
                        </div>

                        {/* Industry & Company */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FiBriefcase className="text-muted-foreground" />
                          <span className="truncate">
                            {ro?.industry || "N/A"} • {ro?.companyName || "N/A"}
                          </span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="ml-2">
                        <GetStatusBadge
                          status={ro?.detailsSubmitted ? "active" : "inactive"}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default UsersTable;
