export enum TeamMemberStatus {
    ACTIVE = "active",
    INVITED = "invited",
    INACTIVE = "inactive",
    ARCHIVED = "archived",
};

export const TeamMemberStatusLabelMap: Record<TeamMemberStatus, string> = {
    active: "Active",
    invited: "Invited",
    inactive: "Inactive",
    archived: "Archived",
} as const;

export const getChipsVarient = (status: TeamMemberStatus) => {
    switch (status) {
        case TeamMemberStatus.ACTIVE:
            return "success";
        case TeamMemberStatus.INVITED:
            return "primary";
        case TeamMemberStatus.ARCHIVED:
        case TeamMemberStatus.INACTIVE:
            return "warning";
        default:
            return "secondary";
    }
};

export const getChipsLabel = (status: TeamMemberStatus) => {
    return TeamMemberStatusLabelMap[status];
};
