import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { ActionItem, ActionMenu, Chips, Loader, Modal, Table } from "../../../ui";
import { InviteMembersModalContent } from ".";
import {
  TeamManagementGlobalFilters,
  TeamManagementFilters,
  UpdateStatusAction,
} from "../team-management.types";
import { useGetTeamMembers, useUpdateStatusTeamMember } from "../api";
import toastHelper from "../../../lib/tostify.helper";
import {
  DEFAULT_PAGE_NUMBER,
  DEFAULT_PAGE_SIZE,
  ProfileRoleLabels,
  QueryKeys,
  StorageKeys,
  useStorage,
} from "../../../shared";
import { getChipsLabel, getChipsVarient } from "../team-management.constants";
import { PagesRoutes } from "../../../routes";

interface ArchivedMembersProps {
  teamManagementFilter: TeamManagementGlobalFilters;
}

export const ArchivedMembers = ({ teamManagementFilter }: Readonly<ArchivedMembersProps>) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { getItem } = useStorage();

  const [shouldOpen, setShouldOpen] = useState(false);
  const [filters, setFilters] = useState<TeamManagementFilters>({
    search: teamManagementFilter.search,
    status: teamManagementFilter.status,
    archived: true,
    pageNumber: DEFAULT_PAGE_NUMBER,
    pageSize: DEFAULT_PAGE_SIZE,
  });

  const loggedInUserEmail = getItem(StorageKeys.USER_DETAIL)?.email;
  const role = getItem(StorageKeys.USER_ROLE);

  const { data, isLoading, isError, error, isFetching } = useGetTeamMembers(filters);
  const {
    mutate,
    isPending,
    isError: isToggleError,
    error: toggleError,
  } = useUpdateStatusTeamMember();

  const handlePageChange = useCallback((page: number, pageSize: number) => {
    setFilters((prev) => ({
      ...prev,
      pageNumber: page,
      pageSize,
    }));
  }, []);

  const invalidateTeamQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_TEAM_MEMBERS] });
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_TEAM_MEMBER_PROFILE_DATA] });
  }, [queryClient]);

  const handleUnarchiveTeamMember = useCallback(
    (id: number) => {
      mutate(
        { id, action: UpdateStatusAction.ARCHIVE },
        {
          onSuccess: (response) => {
            invalidateTeamQueries();
            toastHelper.success(response?.message ?? "Team member unarchived successfully!");
          },
        }
      );
    },
    [mutate, invalidateTeamQueries]
  );

  const columns = useMemo(() => {
    const canUnarchive = (member: any) =>
      role !== ProfileRoleLabels.TEAM_MEMBER &&
      role !== ProfileRoleLabels.VIEW_ONLY &&
      member?.email !== loggedInUserEmail &&
      (
        member?.role !== ProfileRoleLabels.BRAND_ADMIN ||
        role === ProfileRoleLabels.BRAND_ADMIN
      );

    return [
      {
        accessorKey: "name",
        header: "Name",
        size: 150,
      },
      {
        accessorKey: "email",
        header: "Email",
        size: 150,
      },
      {
        accessorKey: "brand_name",
        header: "Brand Association",
        cell: ({ getValue }: any) => {
          const brands: string[] = getValue() || [];
          if (!brands.length) {
            return <span className="text-gray-400 text-sm">—</span>;
          }

          return (
            <div className="flex flex-wrap gap-2">
              {brands.slice(0, 2).map((brand) => (
                <Chips key={brand} value={brand} variant="secondary" />
              ))}
              {brands.length > 2 && (
                <Chips value={`+ ${brands.length - 2}`} variant="secondary" />
              )}
            </div>
          );
        },
        size: 150,
      },
      {
        accessorKey: "role",
        header: "Role",
        size: 150,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }: any) => (
          <Chips value={getChipsLabel(getValue())} variant={getChipsVarient(getValue())} />
        ),
        size: 150,
      },
      {
        id: "actions",
        header: "Actions",
        size: 10,
        cell: ({ row }: any) => {
          const member = row.original;
          const actionItems: ActionItem[] = [
            {
              label: "View profile",
              onClick: () => {
                navigate(`${PagesRoutes.TEAM_MEMBER_PROFILE}/${member.id}`);
              },
              isAvailableAction: !!member.id,
            },
            {
              label: "Unarchive user",
              onClick: () => handleUnarchiveTeamMember(member.id),
              isAvailableAction: canUnarchive(member),
            },
          ];
          return <ActionMenu items={actionItems} />;
        },
      },
    ];
  }, [navigate, handleUnarchiveTeamMember, loggedInUserEmail, role]);

  useEffect(() => {
    if (isError) {
      const detail = error?.response?.data?.detail ?? "Unable to get archived team members";
      toastHelper.error(detail);
    }
  }, [isError, error]);

  useEffect(() => {
    if (isToggleError) {
      const detail = toggleError?.response?.data?.detail ?? "Unable to unarchive team member";
      toastHelper.error(detail);
    }
  }, [isToggleError, toggleError]);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      pageNumber: DEFAULT_PAGE_NUMBER,
      search: teamManagementFilter.search,
      status: teamManagementFilter.status,
    }));
  }, [teamManagementFilter.search, teamManagementFilter.status]);

  const showLoader = isLoading || isPending || isFetching;

  return (
    <div className="flex flex-col min-h-[calc(100vh-258px)]">
      {showLoader && (
        <div className="flex items-center justify-center min-h-[calc(100vh-258px)]">
          <Loader
            message={
              isLoading || isFetching
                ? "Loading archived team members"
                : "Unarchiving team member"
            }
          />
        </div>
      )}

      {!showLoader && !isError && (
        <Table
          currentPageIndex={filters.pageNumber}
          currentPageSize={filters.pageSize}
          onPaginationChange={handlePageChange}
          data={data?.results ?? []}
          columns={columns}
          pageCount={data?.total_pages || 1}
        />
      )}

      <Modal
        isOpen={shouldOpen}
        onClose={() => setShouldOpen(false)}
        title="Invite Team Members"
        className="max-w-[568px]"
      >
        <InviteMembersModalContent closeModal={() => setShouldOpen(false)} />
      </Modal>
    </div>
  );
};
