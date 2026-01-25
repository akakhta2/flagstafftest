import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../../shared';
import { Post } from '../../posts.types';
import { PostsFilter } from '../posts-dashboard.types';

const getPosts = async (filters: PostsFilter): Promise<Post[]> => {
    const params = filters as unknown as Record<
        string,
        string | number | boolean | undefined
    >;

    const { data } = await baseAPIService.get<Post[]>(
        ApiEndpoints.GET_ALL_TWITTER_POSTS,
        params
    );
    return data;
};

export const useGetPosts = (filters: PostsFilter) => {
    const { status, selectedAccount } = filters;

    return useQuery<Post[], AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_POSTS, status, selectedAccount] as const,
        queryFn: () => getPosts(filters),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
        enabled: !!selectedAccount && !!status,
    });
};
