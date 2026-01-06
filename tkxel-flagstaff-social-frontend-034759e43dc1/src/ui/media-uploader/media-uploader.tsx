import React, { useRef, useState, useCallback, useEffect } from 'react';

import PlusIcon from '../../assets/images/svgs/plus.svg?react';
import TrashIcon from '../../assets/images/svgs/trash.svg';

export interface MediaFile {
    id: string;
    file: File;
    url: string;
}

interface MediaUploaderProps {
    label?: string;
    maxFiles?: number;
    onChange?: (files: MediaFile[]) => void;
    mediaFiles?: MediaFile[];
    disabled?: boolean;
}

const MediaUploader = ({
    label = 'Attachments',
    maxFiles = 5,
    onChange,
    mediaFiles: controlledMediaFiles,
    disabled = false,
}: Readonly<MediaUploaderProps>) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [internalMediaFiles, setInternalMediaFiles] = useState<MediaFile[]>(
        []
    );

    const isControlled = controlledMediaFiles !== undefined;
    const mediaFiles = isControlled ? controlledMediaFiles : internalMediaFiles;

    useEffect(() => {
        if (isControlled) {
            setInternalMediaFiles(controlledMediaFiles || []);
        }
    }, [controlledMediaFiles, isControlled]);

    const handleAddMedia = useCallback(() => {
        if (disabled) return;
        fileInputRef.current?.click();
    }, [disabled]);

    const handleFilesSelected = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(e.target.files || []);

            const existingFiles = mediaFiles.map((m) => ({
                name: m.file.name,
                size: m.file.size,
                lastModified: m.file.lastModified,
            }));

            const newUniqueFiles = files.filter(
                (file) =>
                    !existingFiles.some(
                        (existing) =>
                            existing.name === file.name &&
                            existing.size === file.size &&
                            existing.lastModified === file.lastModified
                    )
            );

            if (newUniqueFiles.length === 0) {
                e.target.value = '';
                return;
            }

            const newMediaFiles: MediaFile[] = newUniqueFiles.map((file) => ({
                id: file.name,
                file,
                url: URL.createObjectURL(file),
            }));

            const updated = [...mediaFiles, ...newMediaFiles].slice(
                0,
                maxFiles
            );

            if (!isControlled) setInternalMediaFiles(updated);
            onChange?.(updated);

            e.target.value = '';
        },
        [mediaFiles, maxFiles, onChange, isControlled]
    );

    const handleRemove = useCallback(
        (id: string) => {
            if (disabled) return;
            const updated = mediaFiles.filter((m) => m.id !== id);
            if (!isControlled) setInternalMediaFiles(updated);
            onChange?.(updated);
        },
        [disabled, mediaFiles, isControlled, onChange]
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h6 className="text-sm leading-5 text-[#263238] font-medium">
                    {label}
                </h6>
                <button
                    type="button"
                    onClick={handleAddMedia}
                    className="underline text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1"
                >
                    <PlusIcon className="stroke-[4E4E50]" /> Add Media
                </button>
            </div>

            <div className="bg-white rounded-md p-3 border border-gray-100 min-h-[48px] flex flex-wrap gap-2">
                {mediaFiles.length === 0 ? (
                    <p className="text-sm text-gray-500">Add an attachment</p>
                ) : (
                    mediaFiles.map((media) => (
                        <div
                            key={media.id}
                            className="flex items-center gap-2 bg-gray-100 rounded-md px-2 py-1 text-sm"
                        >
                            {media.file?.type.startsWith('image/') ? (
                                <img
                                    src={media.url}
                                    alt={media.file?.name}
                                    className="w-6 h-6 rounded object-cover"
                                />
                            ) : (
                                <video
                                    src={media.url}
                                    className="w-6 h-6 rounded object-cover"
                                    muted
                                    playsInline
                                >
                                    <track
                                        kind="captions"
                                        src=""
                                        label="No captions"
                                    />
                                </video>
                            )}
                            <span className="truncate max-w-[120px]">
                                {media.file?.name}
                            </span>
                            <button
                                onClick={() => handleRemove(media.id)}
                                className="text-gray-600 hover:text-red-500"
                                title="Remove"
                            >
                                <img src={TrashIcon} alt="Trash icon" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,video/mp4,video/mov"
                multiple
                className="hidden"
                onChange={handleFilesSelected}
            />
        </div>
    );
};

export default MediaUploader;
