import { useState, useRef, useEffect, ChangeEvent } from 'react';

import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';

import EmojiPickerIcon from '../../assets/images/svgs/emoji-picker.svg';
import FilePickerIcon from '../../assets/images/svgs/file-picker.svg';
import CloseIcon from '../../assets/images/svgs/close.svg';

interface InputWithEmojiPickerProps {
    reason: string;
    onReasonChange: (value: string) => void;
    onImageChange?: (file: File | null) => void;
    showUploadImageAction?: boolean;
}

export const InputWithEmojiPicker = ({
    reason,
    onReasonChange,
    onImageChange,
    showUploadImageAction = false,
}: Readonly<InputWithEmojiPickerProps>) => {
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const pickerRef = useRef<HTMLDivElement>(null);

    // Hide emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                pickerRef.current &&
                !pickerRef.current.contains(event.target as Node)
            ) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleEmojiClick = (emojiData: EmojiClickData) => {
        onReasonChange(reason + emojiData.emoji);
    };

    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            onImageChange?.(file);
        }
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const removeImage = () => {
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onImageChange?.(null);
    };

    return (
        <div className="relative w-full">
            {/* Input box */}
            <div className="flex items-center border border-[#EBEBEB] rounded-xl px-3 py-2 shadow-sm bg-white focus-within:ring-2 focus-within:ring-blue-500">
                <input
                    type="text"
                    placeholder="Add reason here"
                    value={reason}
                    onChange={(e) => onReasonChange(e.target.value)}
                    className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
                />
                <div className="flex items-center space-x-2 text-gray-500">
                    {/* Emoji button */}
                    <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        className="hover:text-gray-700 transition-colors"
                        aria-label="Add emoji"
                    >
                        <img src={EmojiPickerIcon} alt="emoji picker icon" />
                    </button>

                    {/* Image upload button */}
                    {showUploadImageAction && (
                        <>
                            <button
                                type="button"
                                onClick={handleImageClick}
                                className="hover:text-gray-700 transition-colors"
                                aria-label="Add image"
                            >
                                <img
                                    src={FilePickerIcon}
                                    alt="file picker icon"
                                />
                            </button>

                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Emoji Picker Popup */}
            {showEmojiPicker && (
                <div
                    ref={pickerRef}
                    className="absolute bottom-12 right-0 z-10 bg-white shadow-lg rounded-xl border p-2"
                >
                    <EmojiPicker
                        onEmojiClick={handleEmojiClick}
                        width={300}
                        height={350}
                    />
                </div>
            )}

            {/* Image Preview */}
            {imagePreview && (
                <div className="mt-3 relative w-fit">
                    <img
                        src={imagePreview}
                        alt="Selected"
                        className="w-24 h-24 object-cover rounded-xl border"
                    />
                    <button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-white border rounded-full p-1 shadow hover:bg-gray-100"
                        aria-label="Remove image"
                    >
                        <img src={CloseIcon} alt="close icon" />
                    </button>
                </div>
            )}
        </div>
    );
};
