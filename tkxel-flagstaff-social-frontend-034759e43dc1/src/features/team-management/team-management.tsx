import { useState, useMemo, ReactNode } from "react";

import { Tabs, Modal } from "../../ui";
import { InviteMembersModalContent, Filters, TeamMembers, RolesAndPermissions, ArchivedMembers } from "./components";
import { TeamManagementGlobalFilters } from "./team-management.types";

const DEFAULT_ACTIVE_TAB = "team";

type TabItemLabel = "Team members" | "Roles & Permissions" | "Archived members";

type TabItemValue = "team" | "rolesAndPermissions" | "archivedMembers";

interface TabItem {
    label: TabItemLabel;
    value: TabItemValue;
    content: ReactNode;
};

const TeamManagement = () => {
    const [shouldOpen, setShouldOpen] = useState(false);
    const [filters, setFilters] = useState<TeamManagementGlobalFilters>({ search: "", status: "all" });

    const tabs: TabItem[] = useMemo(
        () => [
            {
                label: "Team members",
                value: "team",
                content: <TeamMembers teamManagementFilter={filters} />,
            },
            {
                label: "Roles & Permissions",
                value: "rolesAndPermissions",
                content: <RolesAndPermissions />,
            },
            {
                label: "Archived members",
                value: "archivedMembers",
                content: <ArchivedMembers teamManagementFilter={filters} />,
            }
        ],
        [filters]
    );

    return (
        <div className="bg-[#FFFFFFCC] rounded-xl p-6 relative z-10 min-h-[calc(100vh-80px)] flex flex-col overflow-auto mb-6">
            <div className="flex items-center justify-between gap-60">
                <div className="flex-shrink-0 min-w-fit">
                    <h1 className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]">
                        Team Management
                    </h1>
                    <p className="text-base font-medium text-[#4B5565] leading-[150%] tracking-[0.15px]">
                        View, edit or update your profile information
                    </p>
                </div>

                <Filters
                    onFilterChange={setFilters}
                    onInviteClick={() => setShouldOpen(true)}
                />
            </div>

            <Tabs tabs={tabs} defaultActive={DEFAULT_ACTIVE_TAB} className="mt-6 flex-shrink-0 min-w-fit" />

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

export default TeamManagement;
