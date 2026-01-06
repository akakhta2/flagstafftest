import { useCallback, useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import TeamsIcon from "../../../assets/images/svgs/teams.svg";
import {
    ActionItem,
    ActionMenu,
    Chips,
    EmptyState,
    Loader,
    Modal,
    Table,
} from "../../../ui";
import { InviteMembersModalContent } from ".";
import {
    TeamManagementGlobalFilters,
    TeamManagementFilters,
    UpdateStatusAction,
} from "../team-management.types";
import {
    useGetTeamMembers,
    useUpdateStatusTeamMember,
} from "../api";
import toastHelper from "../../../lib/tostify.helper";
import {
    DEFAULT_PAGE_NUMBER,
    DEFAULT_PAGE_SIZE,
    QueryKeys,
    ProfileRoleLabels,
    StorageKeys,
    useStorage,
} from "../../../shared";
import {
    getChipsLabel,
    getChipsVarient,
    TeamMemberStatus,
} from "../team-management.constants";
import { PagesRoutes } from "../../../routes";

interface TeamMembersProps {
    teamManagementFilter: TeamManagementGlobalFilters;
}

export const TeamMembers = ({ teamManagementFilter }: Readonly<TeamMembersProps>) => {
    const queryClient = useQueryClient();
    const { getItem } = useStorage();
    const navigate = useNavigate();

    const [shouldOpen, setShouldOpen] = useState(false);
    const [filters, setFilters] = useState<TeamManagementFilters>({
        search: teamManagementFilter.search,
        status: teamManagementFilter.status,
        archived: false,
        pageNumber: DEFAULT_PAGE_NUMBER,
        pageSize: DEFAULT_PAGE_SIZE,
    });

    const { data, isLoading, isError, error, isFetching } = useGetTeamMembers(filters);
    const {
        mutate,
        isPending,
        isError: isUpdateError,
        error: updateError,
    } = useUpdateStatusTeamMember();

    const userDetails = getItem(StorageKeys.USER_DETAIL);
    const loggedInUserEmail = userDetails?.email;
    const role = getItem(StorageKeys.USER_ROLE);
    const isViewOnlyRole =
        role === ProfileRoleLabels.TEAM_MEMBER || role === ProfileRoleLabels.VIEW_ONLY;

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

    const handleArchiveTeamMember = useCallback(
        (id: number) => {
            mutate(
                { id, action: UpdateStatusAction.ARCHIVE },
                {
                    onSuccess: (response) => {
                        invalidateTeamQueries();
                        toastHelper.success(response?.message ?? "Team member archived successfully!");
                    },
                }
            );
        },
        [mutate, invalidateTeamQueries]
    );

    const handleBlockTeamMember = useCallback(
        (id: number) => {
            mutate(
                { id, action: UpdateStatusAction.BLOCK },
                {
                    onSuccess: (response) => {
                        invalidateTeamQueries();
                        toastHelper.success(response?.message ?? "Team member status updated successfully!");
                    },
                }
            );
        },
        [mutate, invalidateTeamQueries]
    );

    const columns = useMemo(() => {
        const canArchive = (member: any) =>
            !isViewOnlyRole &&
            !!member.id &&
            member.status === TeamMemberStatus.ACTIVE &&
            member.email !== loggedInUserEmail &&
            (member.role !== ProfileRoleLabels.BRAND_ADMIN ||
                role === ProfileRoleLabels.BRAND_ADMIN);

        const canBlock = (member: any) =>
            !isViewOnlyRole &&
            !!member.id &&
            member.email !== loggedInUserEmail &&
            (member.role !== ProfileRoleLabels.BRAND_ADMIN ||
                role === ProfileRoleLabels.BRAND_ADMIN);

        return [
            {
                accessorKey: "name",
                header: "Name",
                cell: ({ getValue }: any) => <>{getValue() || "---"}</>,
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
                    <Chips
                        value={getChipsLabel(getValue())}
                        variant={getChipsVarient(getValue())}
                    />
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
                            label: "Archive user",
                            onClick: () => handleArchiveTeamMember(member.id),
                            isAvailableAction: canArchive(member),
                        },
                        {
                            label: `${member.status === TeamMemberStatus.ACTIVE ? "Block" : "Unblock"
                                } user`,
                            onClick: () => handleBlockTeamMember(member.id),
                            isAvailableAction: canBlock(member),
                        },
                    ];

                    return <ActionMenu items={actionItems} />;
                },
            },
        ];
    }, [navigate, handleArchiveTeamMember, handleBlockTeamMember, role, isViewOnlyRole, loggedInUserEmail]);

    useEffect(() => {
        if (isError) {
            const detail = error?.response?.data?.detail ?? "Unable to get team members";
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (isUpdateError) {
            const detail =
                updateError?.response?.data?.detail ?? "Unable to update team member status";
            toastHelper.error(detail);
        }
    }, [isUpdateError, updateError]);

    useEffect(() => {
        setFilters((prev) => ({
            ...prev,
            pageNumber: DEFAULT_PAGE_NUMBER,
            search: teamManagementFilter.search,
            status: teamManagementFilter.status,
        }));
    }, [teamManagementFilter.search, teamManagementFilter.status]);

    const showLoader = isLoading || isPending || isFetching;
    const noData = !isError && data?.count === 0;
    const hasData = !isError && data?.count > 0;

    return (
        <div className="flex flex-col min-h-[calc(100vh-258px)]">
            {showLoader && (
                <div className="flex items-center justify-center min-h-[calc(100vh-258px)]">
                    <Loader
                        message={
                            isLoading || isFetching
                                ? "Loading team members"
                                : "Updating team member status"
                        }
                    />
                </div>
            )}

            {!showLoader && noData && (
                <EmptyState
                    title="Build your team"
                    description="Start by adding your first team member"
                    buttonText="Invite your first member"
                    icon={TeamsIcon}
                    onButtonClick={() => setShouldOpen(true)}
                    shouldShowButton={!isViewOnlyRole}
                />
            )}

            {!showLoader && hasData && (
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
