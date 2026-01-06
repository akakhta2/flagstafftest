import {
    useRef,
    useImperativeHandle,
    forwardRef,
    useState,
    useEffect,
} from 'react';

import { CustomButton } from '../custom-button';

import RightArrowIcon from '../../assets/images/svgs/blue-bg-right-arrow.svg';
import StarsIcon from '../../assets/images/svgs/blue-gradient-stars.svg';
import EditIcon from '../../assets/images/svgs/edit.svg';

export interface Message {
    id?: number;
    text: string;
    sender: 'user' | 'brand';
    version?: string;
}

interface ChatBoxProps {
    messages: Message[];
    onUserMessage?: (message: Message) => Promise<Message>;
    onUseResponse?: (message: Message) => void;
    onEditMessage?: (message: Message) => void;
    selectedResponse?: Message | null;
    suggestions?: Array<string>;
    shouldViewOnly?: boolean;
}

export interface ChatBoxRef {
    scrollToMessage: (id: string | number) => void;
}

export const ChatBox = forwardRef<ChatBoxRef, ChatBoxProps>(
    (
        {
            messages,
            onUserMessage,
            onUseResponse,
            selectedResponse,
            onEditMessage,
            shouldViewOnly,
            suggestions = [],
        },
        ref
    ) => {
        const messageRefs = useRef<
            Record<string | number, HTMLDivElement | null>
        >({});
        const chatContainerRef = useRef<HTMLDivElement>(null);
        const prevMessageCount = useRef(messages.length);
        const inputRef = useRef<HTMLInputElement>(null);

        const [isTyping, setIsTyping] = useState(false);

        useImperativeHandle(ref, () => ({
            scrollToMessage: (id: string | number) => {
                const el = messageRefs.current[id];
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    el.classList.add('ring-2', 'ring-indigo-400');
                    setTimeout(
                        () => el.classList.remove('ring-2', 'ring-indigo-400'),
                        1500
                    );
                }
            },
        }));

        const handleSend = async (valueFromSuggestion?: string) => {
            const value =
                valueFromSuggestion || inputRef.current?.value?.trim();
            if (!value) return;

            const userMessage: Message = { text: value, sender: 'user' };
            inputRef.current.value = '';

            if (onUserMessage) {
                try {
                    setIsTyping(true);
                    await onUserMessage(userMessage);
                } catch (err) {
                    console.error('Error fetching response:', err);
                } finally {
                    setIsTyping(false);
                }
            }
        };

        useEffect(() => {
            if (!chatContainerRef.current) return;

            if (messages.length > prevMessageCount.current) {
                chatContainerRef.current.scrollTo({
                    top: chatContainerRef.current.scrollHeight,
                    behavior: 'smooth',
                });
            }

            prevMessageCount.current = messages.length;
        }, [messages]);

        return (
            <div className="bg-white shadow-sm rounded-2xl border border-gray-100 w-full mx-auto">
                <div className="flex justify-between items-start p-4">
                    <div className="flex gap-2">
                        <img src={StarsIcon} alt="stars icon" />
                        <div>
                            <h3 className="bg-gradient-to-r from-[#545BD1] to-[#C2C6FF] bg-clip-text text-transparent font-medium text-sm leading-5">
                                Flagstaff Social
                            </h3>
                            <p className="text-[#4E4E5B] text-sm leading-[18px]">
                                Inspired by insight
                            </p>
                        </div>
                    </div>
                </div>

                <div
                    ref={chatContainerRef}
                    className="relative border-t border-b border-[#E5E7EB] p-4 h-[260px] overflow-y-auto flex flex-col gap-[30px] mr-4"
                >
                    {messages?.length > 0 ? (
                        <>
                            {messages?.map((msg, index) => (
                                <div
                                    key={msg?.version ?? index}
                                    ref={(el) => {
                                        if (msg.version)
                                            messageRefs.current[msg.version] =
                                                el;
                                    }}
                                    className={`rounded-lg text-sm ${
                                        msg.sender === 'brand'
                                            ? 'bg-white p-4 w-full border border-[#EEEEEE] text-[#263238] hover:bg-gradient-to-r hover:from-[#d6d8d96b] hover:to-white transition-all self-start hover:border-[#d6d8d9]'
                                            : 'bg-[#F6F6FF] max-w-96 p-2 text-[#4E4E5B] self-end'
                                    }`}
                                >
                                    {msg.text}
                                    {msg.sender === 'brand' &&
                                        !!msg.version && (
                                            <p className="text-xs text-[#263238] flex items-center justify-end gap-1 mt-1">
                                                V{msg?.version}
                                                <button
                                                    onClick={() =>
                                                        onEditMessage(msg)
                                                    }
                                                >
                                                    <img
                                                        src={EditIcon}
                                                        alt="edit icon"
                                                    />
                                                </button>
                                            </p>
                                        )}
                                    {msg.sender === 'brand' &&
                                        (!selectedResponse ||
                                            selectedResponse.version !==
                                                msg.version) && (
                                            <div className="flex justify-end mt-2">
                                                <CustomButton
                                                    disabled={shouldViewOnly}
                                                    variant="outline"
                                                    onClick={() =>
                                                        onUseResponse?.(msg)
                                                    }
                                                >
                                                    Use Response
                                                </CustomButton>
                                            </div>
                                        )}
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex items-center gap-2 self-start bg-white border border-[#EEEEEE] px-4 py-2 rounded-lg">
                                    <div className="flex gap-1">
                                        <span className="w-2 h-2 bg-[#545BD1] rounded-full animate-bounce"></span>
                                        <span className="w-2 h-2 bg-[#545BD1] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                        <span className="w-2 h-2 bg-[#545BD1] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="absolute bottom-3 left-3 max-h-[260px] overflow-y-auto flex flex-col gap-3">
                            {suggestions?.length > 0 && (
                                <>
                                    <p className="text-base font-medium text-[#263238]">
                                        Content Suggestions
                                    </p>
                                    <div className="flex flex-col flex-wrap gap-2">
                                        {suggestions.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                onClick={() =>
                                                    handleSend(suggestion)
                                                }
                                                className="text-sm hover:border-indigo-400 hover:bg-indigo-50 text-[#4B5565] bg-[#F4F4F4] rounded-lg p-2 transition-all text-left"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 p-3">
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Ask anything..."
                        className="flex-1 text-sm focus:outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button
                        disabled={shouldViewOnly || isTyping}
                        onClick={() => handleSend()}
                    >
                        <img src={RightArrowIcon} alt="Send icon" />
                    </button>
                </div>
            </div>
        );
    }
);
