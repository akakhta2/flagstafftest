import { format } from 'date-fns';

import { Chips } from '../../../../ui';
import { Post } from '../../posts.types';
import { formatCount } from '../../../../lib';
import { getStatusChipsLabel, getStatusChipsVarient } from '../../../../shared';

import AvatarIcon from '../../../../assets/images/svgs/avatar.svg';

interface PostCardProps {
    post: Post;
    shouldDisplayStatus: boolean;
    shouldDisplayAnalytics: boolean;
    onCardClick?: (post: Post) => void;
}

export const PostCard = ({
    post,
    shouldDisplayStatus,
    shouldDisplayAnalytics,
    onCardClick,
}: Readonly<PostCardProps>) => {
    return (
        <button onClick={() => onCardClick?.(post)}>
            <div className="rounded-xl p-4 bg-white flex flex-col h-full">
                <div className="flex gap-1 justify-between items-center">
                    <div className="flex gap-1 items-center">
                        <div>
                            <img
                                src={post?.account_image || AvatarIcon}
                                alt="account profile pic"
                                className="w-6 h-6 rounded-full"
                            />
                        </div>
                        <div>
                            <h6 className="text-sm leading-5 text-[#263238]">
                                {post?.account_name}
                            </h6>
                        </div>
                    </div>
                    <div>
                        {shouldDisplayStatus ? (
                            <Chips
                                value={getStatusChipsLabel(post?.status)}
                                variant={getStatusChipsVarient(post?.status)}
                            />
                        ) : (
                            <span className="leading-5 text-xs text-[#919DAE]">
                                Created at:{' '}
                                {format(post?.created_at, 'd MMM yyyy')}
                            </span>
                        )}
                    </div>
                </div>
                <p className="text-sm text-[#4E4E5B] mb-0 mt-2 flex-1 text-left">
                    {post?.content}
                </p>
                {shouldDisplayStatus && (
                    <p className="mt-auto text-left">
                        <span className="leading-5 text-xs text-[#919DAE]">
                            Created at: {format(post?.created_at, 'd MMM yyyy')}
                        </span>
                    </p>
                )}
                {shouldDisplayAnalytics && post?.analytics && (
                    <>
                        <h6 className="text-black text-[10px] my-2 text-left">
                            Post analytics
                        </h6>
                        <div className="bg-[#F8FAFC] rounded-md p-[6px] flex items-center gap-2">
                            <div className="grow basis-0 border-r border-[#9AA4B2]">
                                <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                                    Likes
                                </h5>
                                <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                                    {formatCount(post?.analytics?.likes ?? 0)}
                                </h5>
                            </div>
                            <div className="grow basis-0 border-r border-[#9AA4B2]">
                                <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                                    Retweets
                                </h5>
                                <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                                    {formatCount(
                                        post?.analytics?.retweets ?? 0
                                    )}
                                </h5>
                            </div>
                            <div className="grow basis-0">
                                <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                                    Replies
                                </h5>
                                <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                                    {formatCount(post?.analytics?.replies ?? 0)}
                                </h5>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </button>
    );
};
