import { useState, useRef, useEffect } from "react";
import { sendMessage } from "../services/api";
import Message from "./Message";

const SUGGESTION_CHIPS = [
  "Tell me about SSN College",
  "PSG Tech placements?",
  "CEG cutoff ranks",
  "Fees at KCT",
  "Best colleges in Chennai",
  "Courses at TCE Madurai",
];

export default function ChatBox() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (text) => {
    const query = (text || input).trim();
    if (!query) return;

    const userMsg = { role: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessage(query);
      const botMsg = { role: "bot", text: reply };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Sorry, I couldn't connect to the server. Please try again." },
      ]);
    }

    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container" role="main" aria-label="College chatbot">
      {/* Messages area */}
      <div className="chat-window" role="log" aria-live="polite" aria-label="Chat messages">
        {messages.length === 0 ? (
          /* Empty / welcome state */
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">🏫</div>
            <h2 className="empty-title">Ask me anything about colleges</h2>
            <p className="empty-desc">
              Get instant, detailed answers about Tamil Nadu engineering colleges — fees, placements,
              cutoffs, courses, facilities, and more.
            </p>
            <div className="suggestion-chips" role="list" aria-label="Suggested questions">
              {SUGGESTION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  className="chip"
                  role="listitem"
                  onClick={() => handleSend(chip)}
                  aria-label={`Ask: ${chip}`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation messages */
          messages.map((msg, i) => (
            <div
              key={i}
              className={`message-row ${msg.role}`}
              aria-label={msg.role === "user" ? "Your message" : "Bot response"}
            >
              {/* Avatar */}
              <div
                className={`message-avatar ${msg.role === "bot" ? "bot-avatar" : "user-avatar"}`}
                aria-hidden="true"
              >
                {msg.role === "bot" ? "🤖" : "👤"}
              </div>

              {/* Bubble */}
              <Message role={msg.role} text={msg.text} />
            </div>
          ))
        )}

        {/* Typing indicator */}
        {loading && (
          <div className="typing-indicator-row" aria-live="polite" aria-label="Bot is typing">
            <div className="message-avatar bot-avatar" aria-hidden="true">🤖</div>
            <div className="typing-indicator" aria-hidden="true">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} aria-hidden="true" />
      </div>

      {/* Input area */}
      <div className="input-area">
        <div className="input-wrapper">
          <input
            id="chat-input"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about any college — e.g. 'SSN fees' or 'PSG placements'…"
            disabled={loading}
            aria-label="Type your question"
            autoComplete="off"
          />
        </div>
        <button
          id="send-btn"
          className="send-btn"
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          aria-label="Send message"
          title="Send (Enter)"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
