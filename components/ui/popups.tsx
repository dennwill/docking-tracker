import { FC } from "react";

export const SavingPopup: FC = () => (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-start z-50">
        <div className="fixed top-8 transform -translate-x-1/2 left-1/2 bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-xl flex items-center space-x-3 animate-pulse">
            <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                ></circle>
                <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
            </svg>
            <span>Saving changes...</span>
        </div>
    </div>
);

export const Success: FC = () => (
    <div className="fixed inset-0 bg-black bg-opacity-0 flex justify-center items-start z-50">
        <div className="fixed top-8 transform -translate-x-1/2 left-1/2 bg-green-600 text-white font-semibold py-3 px-6 rounded-lg shadow-xl flex items-center space-x-3 animate-pulse">
            <svg
                className="h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                />
            </svg>
            <span>Changes saved successfully!</span>
        </div>
    </div>
);

export const ErrorPopup: FC<{ message: string }> = ({ message }) => (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-start z-50">
        <div className="fixed top-8 transform -translate-x-1/2 left-1/2 bg-red-600 text-white font-semibold py-3 px-6 rounded-lg shadow-xl flex items-center space-x-3">
            <svg
                className="h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
            <span>{message}</span>
        </div>
    </div>
);
