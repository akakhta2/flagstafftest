import { ReactNode, useMemo } from 'react';
import { BrandDetailTabs } from './brand-detail.types';
import { BrandPosts, MemoizedBrandDetailHeader } from './components';
import { Tabs } from '../../../ui';

interface BrandTabsItem {
    label: BrandDetailTabs;
    value: BrandDetailTabs;
    content: ReactNode;
}

const BrandDetail = () => {
    const tabs: Array<BrandTabsItem> = useMemo(
        () => [
            {
                label: BrandDetailTabs.POSTS,
                value: BrandDetailTabs.POSTS,
                content: <BrandPosts />,
            },
        ],
        []
    );
    return (
        <div>
            <MemoizedBrandDetailHeader
                brandName={'Lays Co'}
                brandBio={
                    'Redefining snacking culture with flavor-forward ideas'
                }
            />
            <Tabs
                tabs={tabs}
                defaultActive={BrandDetailTabs.POSTS}
                className="flex-shrink-0 min-w-fit mt-4"
            />
        </div>
    );
};

export default BrandDetail;
