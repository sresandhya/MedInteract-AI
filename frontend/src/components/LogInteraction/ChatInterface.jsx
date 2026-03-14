import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendMessage, addUserMessage, clearChat } from "../../store/chatSlice";
import { loadInteractions } from "../../store/interactionSlice";
import toast from "react-hot-toast";
import { FiSend, FiTrash2, FiTool, FiCpu } from "react-icons/fi";

const suggestions = [
  "Log a visit with Dr. Rajesh Sharma about Cardiolex",
  "What should I do next with Dr. Priya Patel?",
  "Summarize my interactions with Dr. Amit Gupta",
  "Analyze sentiment of interaction #1",
  "Edit interaction #1 notes to add follow-up details",
];

export default function ChatInterface({ selectedHcpId }) {
  const dispatch = useDispatch();
  const { messages, loading } = useSelector((s) => s.chat);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    dispatch(addUserMessage(text));
    setInput("");

    try {
      await dispatch(
        sendMessage({ message: text, hcp_id: selectedHcpId || null })
      ).unwrap();
      dispatch(loadInteractions());
    } catch (err) {
      toast.error("Failed to get AI response");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (text) => {
    setInput(text);
    inputRef.current?.focus();
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="welcome-msg">
            <h4>AI CRM Assistant</h4>
            <p>
              I can help you log interactions, analyze sentiment, get summaries,
              and suggest next actions. Try one of these:
            </p>
            <div className="suggestion-chips">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  className="suggestion-chip"
                  onClick={() => handleSuggestion(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`}>
            <div className="chat-avatar">
              {msg.role === "user" ? "You" : <FiCpu size={16} />}
            </div>
            <div>
              <div className="chat-bubble">
                {msg.content.split("\n").map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    {i < msg.content.split("\n").length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
              {msg.tool_calls && msg.tool_calls.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                  {msg.tool_calls.map((tc, j) => (
                    <span key={j} className="chat-tool-badge">
                      <FiTool size={10} />
                      {tc.tool}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <div className="chat-avatar">
              <FiCpu size={16} />
            </div>
            <div className="chat-bubble">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {messages.length > 0 && (
          <button
            className="btn btn-ghost"
            onClick={() => dispatch(clearChat())}
            title="Clear chat"
          >
            <FiTrash2 size={18} />
          </button>
        )}
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder="Describe your interaction or ask the AI assistant..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!input.trim() || loading}
        >
          <FiSend size={18} />
        </button>
      </div>
    </div>
  );
}
