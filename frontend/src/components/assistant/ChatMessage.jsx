
import { useState } from "react";
import { Copy, Check } from "lucide-react";

function ChatMessage({ message }) {
    const isUser = message.role === "user";
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(message.content);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 1500);
        } catch {
            console.error("Unable to copy message.");
        }
    };

    return (
        <div
            className={`chat-message ${
                isUser ? "user-message" : "assistant-message"
            }`}
        >
            <div className="chat-message-label">
                {isUser ? "You" : "FinTrack AI"}
            </div>

            <div className="chat-message-content">
                {message.content}
            </div>

            {!isUser && (
                <button
                    type="button"
                    className="copy-message-button"
                    onClick={handleCopy}
                    title="Copy response"
                >
                    {copied ? (
                        <Check size={14} />
                    ) : (
                        <Copy size={14} />
                    )}

                    {copied ? "Copied" : "Copy"}
                </button>
            )}
        </div>
    );
}

export default ChatMessage;
