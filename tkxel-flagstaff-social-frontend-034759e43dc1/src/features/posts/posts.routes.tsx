import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const Posts = lazy(() => import('./posts-dashboard/posts-dashboard'));
const CreatePost = lazy(() => import('./create-post/create-post'));
const UpdatePost = lazy(() => import('./update-post/update-post'));

export const postsRoutes = [
    {
        path: PagesRoutes.POSTS,
        handle: { breadcrumb: 'Post dashboard' },
        children: [
            {
                index: true,
                element: <Posts />,
            },
            {
                path: PagesRoutes.CREATE_POST,
                element: <CreatePost />,
                handle: { breadcrumb: 'Post playground' },
            },
            {
                path: `${PagesRoutes.UPDATE_POST}/:postId/tweet/:tweetId`,
                element: <UpdatePost />,
                handle: { breadcrumb: 'Post playground' },
            },
        ],
    },
];
