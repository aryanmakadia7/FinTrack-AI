
import { useEffect, useRef, useState } from "react";
import {
    Send,
    Bot,
    Sparkles,
    Trash2,
    AlertCircle,
} from "lucide-react";

import ChatMessage from "../components/assistant/ChatMessage";
import { sendAssistantMessage } from "../services/assistantService";
import "./Assistant.css";

const STORAGE_KEY = "fintrack_assistant_messages";

const welcomeMessage = {
    role: "assistant",
    content:
        "Hello! I'm your FinTrack AI financial assistant. I can help you understand your income, expenses, budgets, savings goals and spending patterns. What would you like to know?",
};

const defaultSuggestions = [
    "Show my monthly financial summary",
    "Which category has the highest spending?",
    "Show my budget status",
    "Show my savings goals",
];

function loadMessages() {
    try {
        const savedMessages = sessionStorage.getItem(STORAGE_KEY);

        if (!savedMessages) {
            return [welcomeMessage];
        }

        const parsedMessages = JSON.parse(savedMessages);

        if (
            Array.isArray(parsedMessages) &&
            parsedMessages.length > 0 &&
            parsedMessages.every(
                (message) =>
                    message &&
                    ["user", "assistant"].includes(message.role) &&
                    typeof message.content === "string"
            )
        ) {
            return parsedMessages;
        }
    } catch (error) {
        console.error("Unable to load assistant history:", error);
    }

    return [welcomeMessage];
}

function Assistant() {
    const [messages, setMessages] = useState(loadMessages);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [suggestions, setSuggestions] = useState(defaultSuggestions);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        try {
            sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(messages)
            );
        } catch (storageError) {
            console.error(
                "Unable to save assistant history:",
                storageError
            );
        }
    }, [messages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, loading]);

    const clearChat = () => {
        if (loading) {
            return;
        }

        setMessages([welcomeMessage]);
        setQuestion("");
        setError("");
        setSuggestions(defaultSuggestions);

        sessionStorage.removeItem(STORAGE_KEY);

        inputRef.current?.focus();
    };

    const handleSend = async (messageText = question) => {
        const trimmedQuestion = messageText.trim();

        if (!trimmedQuestion || loading) {
            return;
        }

        if (trimmedQuestion.length > 2000) {
            setError("Your message cannot exceed 2000 characters.");
            return;
        }

        const updatedMessages = [
            ...messages,
            {
                role: "user",
                content: trimmedQuestion,
            },
        ];

        setMessages(updatedMessages);
        setQuestion("");
        setError("");
        setLoading(true);

        try {
            const history = updatedMessages
                .slice(-10)
                .map((message) => ({
                    role: message.role,
                    content: message.content,
                }));

            const response = await sendAssistantMessage(
                trimmedQuestion,
                history
            );

            if (!response || typeof response.answer !== "string") {
                throw new Error("Invalid response received from the server.");
            }

            setMessages((previousMessages) => [
                ...previousMessages,
                {
                    role: "assistant",
                    content: response.answer,
                },
            ]);

            setSuggestions(
                Array.isArray(response.suggestions) &&
                    response.suggestions.length > 0
                    ? response.suggestions
                    : defaultSuggestions
            );
        } catch (requestError) {
            console.error(
                "Assistant request failed:",
                requestError
            );

            setError(
                requestError.response?.data?.detail ||
                    requestError.message ||
                    "Unable to connect to FinTrack AI. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        handleSend();
    };

    const handleKeyDown = (event) => {
        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            handleSend();
        }
    };

    const handleSuggestionClick = (suggestion) => {
        handleSend(suggestion);
    };

    return (
        <div className="assistant-page">
            <div className="assistant-header">
                <div className="assistant-title">
                    <div className="assistant-icon">
                        <Bot size={25} />
                    </div>

                    <div>
                        <h1>FinTrack AI Assistant</h1>
                        <p>
                            Your personal financial assistant
                        </p>
                    </div>
                </div>

                <div className="assistant-header-actions">
                    <button
                        type="button"
                        className="clear-chat-button"
                        onClick={clearChat}
                        disabled={loading}
                        title="Clear conversation"
                    >
                        <Trash2 size={16} />
                        Clear Chat
                    </button>
                </div>
            </div>

            <div className="assistant-chat-container">
                <div className="assistant-chat-messages">
                    {messages.map((message, index) => (
                        <ChatMessage
                            key={`${index}-${message.role}`}
                            message={message}
                        />
                    ))}

                    {loading && (
                        <div className="assistant-typing">
                            <Sparkles size={17} />
                            <span>
                                FinTrack AI is preparing your response...
                            </span>
                        </div>
                    )}

                    {error && (
                        <div className="assistant-error">
                            <AlertCircle size={17} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                <div className="assistant-suggestions">
                    <div className="assistant-suggestions-heading">
                        <Sparkles size={16} />
                        <span>Suggested questions</span>
                    </div>

                    <div className="assistant-suggestion-list">
                        {suggestions.map((suggestion, index) => (
                            <button
                                key={`${index}-${suggestion}`}
                                type="button"
                                className="assistant-suggestion-button"
                                onClick={() =>
                                    handleSuggestionClick(suggestion)
                                }
                                disabled={loading}
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>

                <form
                    className="assistant-input-container"
                    onSubmit={handleSubmit}
                >
                    <textarea
                        ref={inputRef}
                        className="assistant-input"
                        placeholder="Ask something about your finances..."
                        value={question}
                        onChange={(event) =>
                            setQuestion(event.target.value.slice(0, 2000))
                        }
                        onKeyDown={handleKeyDown}
                        maxLength={2000}
                        rows={2}
                        disabled={loading}
                    />

                    <div className="assistant-input-footer">
                        <span className="assistant-character-count">
                            {question.length}/2000
                        </span>

                        <button
                            type="submit"
                            className="assistant-send-button"
                            disabled={!question.trim() || loading}
                            title="Send message"
                        >
                            <Send size={18} />
                            Send
                        </button>
                    </div>
                </form>

                <p className="assistant-disclaimer">
                    FinTrack AI provides information based on your recorded
                    financial data. Review important financial decisions
                    carefully.
                </p>
            </div>
        </div>
    );
}

export default Assistant;
