import { memo } from 'react';
import { ActionMenu } from '../../../../ui';
import toastHelper from '../../../../lib/tostify.helper';

interface BrandDetailHeaderProps {
    brandName: string;
    brandBio: string;
}

const BrandDetailHeader = ({
    brandName,
    brandBio,
}: Readonly<BrandDetailHeaderProps>) => {
    return (
        <div className="flex justify-between gap-3">
            <div>
                <h2 className="text-2xl font-bold">
                    {brandName ?? 'Brand Name'}
                </h2>
                <h6 className="text-sm">{brandBio ?? 'Brand Bio'}</h6>
            </div>
            <div>
                <ActionMenu
                    buttonStyle="px-1 py-1"
                    items={[
                        {
                            label: 'Edit Brand',
                            onClick: (e) => {
                                toastHelper.info('Coming soon');
                                e.stopPropagation();
                            },
                            isAvailableAction: true,
                        },
                        {
                            label: 'Add Member',
                            onClick: (e) => {
                                toastHelper.info('Coming soon');
                                e.stopPropagation();
                            },
                            isAvailableAction: true,
                        },
                        {
                            label: 'Remove Brand',
                            onClick: (e) => {
                                toastHelper.info('Coming soon');
                                e.stopPropagation();
                            },
                            isAvailableAction: true,
                        },
                    ]}
                />
            </div>
        </div>
    );
};

export const MemoizedBrandDetailHeader = memo(BrandDetailHeader);
