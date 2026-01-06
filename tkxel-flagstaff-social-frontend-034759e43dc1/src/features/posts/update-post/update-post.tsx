import { useParams } from 'react-router-dom';

import { Loader } from '../../../ui';
import { useGetPostById } from './api';
import { CreatePostProvider } from '../../post-builder/providers/post-builder-context';
import { PostBuilder } from '../../post-builder';

const UpdatePost = () => {
    const { postId, tweetId } = useParams();
    const {
        data: post,
        isLoading,
        isError,
        error,
    } = useGetPostById(+postId, +tweetId);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader message="Loading post..." />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex items-center justify-center h-screen text-red-500">
                {error?.response?.data?.detail ?? 'Failed to load post'}
            </div>
        );
    }

    if (!post) {
        return (
            <div className="flex items-center justify-center h-screen text-gray-500">
                Post not found.
            </div>
        );
    }

    return (
        <CreatePostProvider>
            <PostBuilder mode="edit" initialPost={post} />
        </CreatePostProvider>
    );
};

export default UpdatePost;
