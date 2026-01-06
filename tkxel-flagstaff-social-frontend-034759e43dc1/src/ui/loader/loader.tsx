interface LoaderProps {
    message?: string;
}

export const Loader = ({
    message = "Loading...",
}: Readonly<LoaderProps>) => {
    return (
        <div className="flex items-center justify-center flex-col gap-2">
            <svg
                className="animate-spin w-6 h-6 text-gray-700"
                viewBox="0 0 15 15"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Loading"
                role="img"
            >
                <title>Loading...</title>
                <path
                    d="M8 1V.5H7V1zM7 4.5V5h1v-.5zm1 6V10H7v.5zM7 14v.5h1V14zM4.5 7.995H5v-1h-.5zm-3.5-1H.5v1H1zM14 8h.5V7H14zm-3.5-1.005H10v1h.5zM7 1v3.5h1V1zm0 9.5V14h1v-3.5zM4.5 6.995H1v1h3.5zM14 7l-3.5-.005v1L14 8zM2.147 2.854l3 3 .708-.708-3-3zm10-.708-3 3 .708.708 3-3zM2.854 12.854l3-3-.708-.708-3 3zm6.292-3 3 3 .708-.708-3-3z"
                    fill="currentColor"
                />
            </svg>
            <p>{message}</p>
        </div>
    );
};
