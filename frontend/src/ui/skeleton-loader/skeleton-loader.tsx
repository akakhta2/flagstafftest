import clsx from "clsx";

export interface SkeletonLine {
    width?: string;
    height?: string;
    className?: string;
}

export type SkeletonVariant = "text" | "card" | "list" | "media";

interface SkeletonLoaderProps {
    variant?: SkeletonVariant;
    lines?: Array<SkeletonLine>;
    showAvatar?: boolean;
    avatarSize?: string;
    rounded?: boolean;
    className?: string;
}

export const SkeletonLoader = ({
    variant = "text",
    lines,
    showAvatar = false,
    avatarSize = "48px",
    rounded = true,
    className = "",
}: Readonly<SkeletonLoaderProps>) => {

    const defaultVariants: Record<SkeletonVariant, Array<SkeletonLine>> = {
        text: [
            { width: "100%", height: "14px" },
            { width: "80%", height: "14px" },
            { width: "60%", height: "14px" },
        ],
        list: [
            { width: "50%", height: "16px" },
            { width: "75%", height: "16px" },
            { width: "60%", height: "16px" },
        ],
        card: [
            { width: "100%", height: "160px" },
            { width: "90%", height: "16px" },
            { width: "70%", height: "14px" },
        ],
        media: [
            { width: "100%", height: "200px" },
            { width: "80%", height: "16px" },
            { width: "60%", height: "14px" },
        ],
    };

    const skeletonLines = lines ?? defaultVariants[variant];
    const baseAnimation = "animate-pulse";

    return (
        <div
            className={clsx("flex items-start gap-4 w-full", className, {
                "flex-col": variant === "card" || variant === "media",
            })}
        >
            {showAvatar && variant !== "card" && variant !== "media" && (
                <div
                    className={clsx("bg-gray-200 flex-shrink-0", baseAnimation)}
                    style={{
                        width: avatarSize,
                        height: avatarSize,
                        borderRadius: "50%",
                    }}
                />
            )}

            <div
                className={clsx("flex flex-col gap-2 w-full", {
                    "items-center": variant === "card" || variant === "media",
                })}
            >
                {skeletonLines.map((line, idx) => (
                    <div
                        key={`${line.className}-${idx}`}
                        className={clsx(
                            baseAnimation,
                            "bg-gray-200",
                            line.className,
                            rounded ? "rounded-full" : "rounded-sm"
                        )}
                        style={{
                            width: line.width ?? "100%",
                            height: line.height ?? "12px",
                        }}
                    />
                ))}
            </div>
        </div>
    );
};
