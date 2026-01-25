import { useCallback, useState } from 'react';

import { CustomButton, Message } from '../../../ui';
import { useUpdatePrompt } from '../api';
import { useCreatePost } from '../providers/post-builder-context';
import toastHelper from '../../../lib/tostify.helper';

interface EditMessageModalContentProps {
    message: Message;
    close: () => void;
}

const EditMessageModalContent = ({
    message,
    close,
}: Readonly<EditMessageModalContentProps>) => {
    const [value, setValue] = useState(message.text);

    const { messages, setMessages, setSelectedResponse } = useCreatePost();

    const { mutate: mutatePrompt, isPending } = useUpdatePrompt();

    const handleSaveChanges = useCallback(() => {
        mutatePrompt(
            {
                content: value,
                versionId: message.id,
            },
            {
                onSuccess: () => {
                    const updatedMessages = messages.map((msg) =>
                        msg.id === message.id ? { ...msg, text: value } : msg
                    );

                    setMessages(updatedMessages);
                    const updatedMsg = updatedMessages.find(
                        (msg) => msg.id === message.id
                    );
                    if (updatedMsg) {
                        setSelectedResponse(updatedMsg);
                    }
                    toastHelper.success('Prompt updated successfully!');
                    close?.();
                },
                onError: (error) => {
                    const detail =
                        error?.response?.data?.detail ??
                        'Unable to Update Prompt, please try again.';
                    toastHelper.error(detail);
                },
            }
        );
    }, [
        close,
        message.id,
        messages,
        mutatePrompt,
        setMessages,
        setSelectedResponse,
        value,
    ]);

    return (
        <div>
            <hr className="my-4 -mx-6" />
            <textarea
                rows={5}
                className="resize-none border border-[#EEEEEE] rounded-lg w-full p-3"
                onChange={(inputEvent) => {
                    setValue(inputEvent.target.value);
                }}
                value={value}
                maxLength={280}
            />
            <div className="flex gap-3 justify-end items-center mt-5">
                <CustomButton
                    variant="outlineNoBorder"
                    onClick={close}
                    className="text-[#344054]"
                    disabled={isPending}
                >
                    Cancel
                </CustomButton>
                <CustomButton
                    isSubmitting={isPending}
                    disabled={isPending}
                    onClick={handleSaveChanges}
                >
                    Save Changes
                </CustomButton>
            </div>
        </div>
    );
};

export default EditMessageModalContent;
