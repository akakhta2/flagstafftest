import { useMemo } from 'react';

import { format } from 'date-fns';

import { useCreatePost } from '../providers/post-builder-context';
import { SkeletonLoader } from '../../../ui';

import AvatarIcon from '../../../assets/images/svgs/avatar.svg';

export const TwitterLivePreview = () => {
    const { selectedAccount, selectedResponse, mediaFiles } = useCreatePost();

    const today = useMemo(() => new Date(), []);

    return (
        <div className="rounded-xl lg:mx-4 p-4 bg-white flex flex-col h-fit w-full lg:max-w-96">
            <div className="flex gap-1 justify-between items-center">
                <div className="flex gap-1 items-center">
                    <div>
                        <img
                            src={
                                selectedAccount?.profile_image_url || AvatarIcon
                            }
                            alt="account profile pic"
                            className="w-10 h-10 rounded-full"
                        />
                    </div>
                    <div>
                        <h6 className="text-sm leading-5 text-[#263238]">
                            {selectedAccount.social_username}{' '}
                            <span className="leading-5 text-xs text-[#919DAE] ml-1">
                                {selectedAccount?.social_username}{' '}
                                {format(today, 'MMM d')}
                            </span>
                        </h6>
                    </div>
                </div>
            </div>
            {selectedResponse ? (
                <p className="text-sm text-[#4E4E5B] mt-2 flex-1 px-7">
                    {selectedResponse.text}
                </p>
            ) : (
                <SkeletonLoader
                    variant="text"
                    rounded={false}
                    className="mt-2 flex-1 px-7"
                />
            )}
            {Array.isArray(mediaFiles) && mediaFiles.length > 0 && (
                <div
                    className={`
            grid gap-1 mt-4 px-7
            ${mediaFiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}
        `}
                >
                    {mediaFiles.map((media, index) => {
                        const isLastOdd =
                            mediaFiles.length % 2 !== 0 &&
                            index === mediaFiles.length - 1;

                        return (
                            <div
                                key={media.id}
                                className={`
                        relative overflow-hidden rounded-lg
                        ${isLastOdd ? 'col-span-2' : ''}
                    `}
                            >
                                {media.file.type.startsWith('image/') ? (
                                    <img
                                        src={media.url}
                                        alt={media.file.name}
                                        className="w-full h-[200px] pointer-events-none"
                                    />
                                ) : (
                                    <video
                                        src={media.url}
                                        className="w-full h-[200px] object-cover pointer-events-none"
                                        controls
                                        playsInline
                                        muted
                                    >
                                        <track
                                            kind="captions"
                                            src=""
                                            label="No captions"
                                        />
                                    </video>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
