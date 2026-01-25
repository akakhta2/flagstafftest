import { useState, useEffect } from "react";

import { CustomButton } from "../../../ui";
import { ProfileRoleLabels, StorageKeys, useDebounce, useStorage } from "../../../shared";
import { TeamManagementGlobalFilters } from "../team-management.types";
import SearchIcon from "../../../assets/images/svgs/search.svg";

interface FilterProps {
  onFilterChange: (filters: TeamManagementGlobalFilters) => void;
  onInviteClick: () => void;
}

export const Filters = ({ onFilterChange, onInviteClick }: Readonly<FilterProps>) => {
  const { getItem } = useStorage();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const role = getItem(StorageKeys.USER_ROLE);

  const debouncedSearch = useDebounce(search, 1500);

  useEffect(() => {
    onFilterChange({ search: debouncedSearch, status });
  }, [debouncedSearch, status, onFilterChange]);

  return (
    <div className="flex items-center gap-3 flex-shrink-0 min-w-fit">

      <div className="relative w-[240px]">
        <img
          src={SearchIcon}
          alt="search"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
        />
        <input
          type="text"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-[#D1D5DB] rounded-lg pl-9 pr-3 py-2 text-sm 
                     text-[#111827] placeholder:text-[#9CA3AF] bg-white 
                     focus:outline-none focus:ring-1 focus:ring-[#3C4194]"
        />
      </div>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border border-[#D1D5DB] rounded-lg px-3 py-2 text-sm text-[#000000DE]
                   bg-white focus:outline-none focus:ring-1 focus:ring-[#3C4194]"
      >
        <option value="all">Filter by: All</option>
        <option value="active">Filter by: Active</option>
        <option value="inactive">Filter by: Inactive</option>
        <option value="invited">Filter by: Invited</option>
      </select>

      {
        (role !== ProfileRoleLabels.TEAM_MEMBER && role !== ProfileRoleLabels.VIEW_ONLY) && (
          <CustomButton
            onClick={onInviteClick}
            className="text-sm tracking-[0.46px]"
          >
            Invite Member
          </CustomButton>

        )
      }
    </div>
  );
};
