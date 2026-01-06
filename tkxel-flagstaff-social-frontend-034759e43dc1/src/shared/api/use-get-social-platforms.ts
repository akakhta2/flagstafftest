import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract, QueryKeys, SocialPlatform } from '..';
import { baseAPIService } from '../../services/base-api.service';

const getSocialPlatforms = async (): Promise<Array<SocialPlatform>> => {
    const { data } = await baseAPIService.get<Array<SocialPlatform>>(
        ApiEndpoints.GET_SOCIAL_PLATFORMS
    );
    return data;
};

export const useGetSocialPlatforms = () => {
    return useQuery<Array<SocialPlatform>, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_SOCIAL_PLATFORMS],
        queryFn: getSocialPlatforms,
    });
};
