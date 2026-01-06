import { useEffect, useMemo, useState } from 'react';

import { Loader, Modal, Table } from '../../../ui';
import { useGetRolesAndPermissions } from '../api';
import toastHelper from '../../../lib/tostify.helper';
import { InviteMembersModalContent } from '.';
import { getRoleLabel } from '../../../lib';

export const RolesAndPermissions = () => {
    const [shouldOpen, setShouldOpen] = useState(false);
    const { data, isLoading, isError, error } = useGetRolesAndPermissions();

    const columns = useMemo(
        () => [
            {
                accessorKey: 'role',
                header: 'Roles',
                size: 200,
                cell: ({ getValue }: Readonly<{ getValue: () => string }>) => {
                    const role = getValue();
                    return <span>{getRoleLabel(role)}</span>;
                },
            },
            {
                accessorKey: 'subscription',
                header: 'Subscription',
                size: 500,
            },
            {
                accessorKey: 'brand_management',
                header: 'Brand Management',
                size: 500,
            },
            {
                accessorKey: 'social_accounts',
                header: 'Social Accounts',
                size: 500,
            },
            {
                accessorKey: 'user_management',
                header: 'User Management',
                size: 500,
            },
            {
                accessorKey: 'credits',
                header: 'Credits',
                size: 500,
            },
            {
                accessorKey: 'campaigns',
                header: 'Campaigns',
                size: 800,
            },
            {
                accessorKey: 'posts',
                header: 'Posts',
                size: 500,
            },
            {
                accessorKey: 'approvals',
                header: 'Approvals',
                size: 500,
            },
            {
                accessorKey: 'analytics_and_reportings',
                header: 'Analytics & Reportings',
                size: 600,
            },
            {
                accessorKey: 'tenant_management',
                header: 'Tenant Management',
                size: 500,
            },
        ],
        []
    );

    useEffect(() => {
        if (isError) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get roles and permissions';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    const showLoader = isLoading;

    return (
        <div className="flex flex-col min-h-[calc(100vh-258px)]">
            {showLoader && (
                <div className="flex items-center justify-center min-h-[calc(100vh-258px)]">
                    <Loader message="Loading roles and permissions" />
                </div>
            )}

            {!showLoader && !isError && data && (
                <Table
                    minWidth="2000px"
                    variant="striped"
                    currentPageIndex={1}
                    currentPageSize={10}
                    showPagination={false}
                    data={data?.roles ?? []}
                    columns={columns}
                    pageCount={1}
                />
            )}

            <Modal
                isOpen={shouldOpen}
                onClose={() => setShouldOpen(false)}
                title="Invite Team Members"
                className="max-w-[568px]"
            >
                <InviteMembersModalContent
                    closeModal={() => setShouldOpen(false)}
                />
            </Modal>
        </div>
    );
};
