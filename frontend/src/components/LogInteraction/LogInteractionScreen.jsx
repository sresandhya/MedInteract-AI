import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadHCPs, loadProducts } from "../../store/hcpSlice";
import { loadInteractions } from "../../store/interactionSlice";
import StructuredForm from "./StructuredForm";
import ChatInterface from "./ChatInterface";
import InteractionCard from "./InteractionCard";
import {
  FiEdit3, FiMessageCircle, FiList,
  FiUsers, FiChevronRight,
} from "react-icons/fi";

export default function LogInteractionScreen() {
  const dispatch = useDispatch();
  const [mode, setMode] = useState("form");
  const [selectedHcpId, setSelectedHcpId] = useState(null);
  const { list: interactions, loading: interactionsLoading } = useSelector((s) => s.interactions);
  const { list: hcps } = useSelector((s) => s.hcps);

  useEffect(() => {
    dispatch(loadHCPs());
    dispatch(loadProducts());
    dispatch(loadInteractions());
  }, [dispatch]);

  const totalInteractions = interactions.length;
  const selectedHcp = hcps.find((h) => h.id === selectedHcpId);

  return (
    <div className="page-content">
      {/* Main Grid: Left = Form/Chat, Right = Recent Interactions */}
      <div className="log-grid">
        {/* Left Column — Log Interaction */}
        <div className="card log-card">
          <div className="card-header">
            <h3>Log Interaction</h3>
            <div className="mode-toggle">
              <button
                className={`mode-btn ${mode === "form" ? "active" : ""}`}
                onClick={() => setMode("form")}
              >
                <FiEdit3 size={15} />
                Structured Form
              </button>
              <button
                className={`mode-btn ${mode === "chat" ? "active" : ""}`}
                onClick={() => setMode("chat")}
              >
                <FiMessageCircle size={15} />
                AI Chat
              </button>
            </div>
          </div>

          <div className="card-body">
            {/* Mode description */}
            <div className="mode-description">
              {mode === "form" ? (
                <p>Fill in the structured form below to log your HCP interaction. AI will automatically summarize and analyze sentiment.</p>
              ) : (
                <p>Describe your interaction naturally and the AI assistant will extract details, log the interaction, and provide insights.</p>
              )}
            </div>

            {/* HCP Context Bar */}
            {selectedHcpId && selectedHcp && (
              <div className="hcp-context-bar">
                <div className="hcp-context-avatar">
                  <FiUsers size={16} />
                </div>
                <div className="hcp-info">
                  <h4>Dr. {selectedHcp.first_name} {selectedHcp.last_name}</h4>
                  <p>{selectedHcp.specialty} — {selectedHcp.organization}</p>
                </div>
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => setSelectedHcpId(null)}
                >
                  Change HCP
                </button>
              </div>
            )}

            {/* Render Form or Chat */}
            {mode === "form" ? (
              <StructuredForm
                selectedHcpId={selectedHcpId}
                onSelectHcp={setSelectedHcpId}
              />
            ) : (
              <ChatInterface selectedHcpId={selectedHcpId} />
            )}
          </div>
        </div>

        {/* Right Column — Recent Interactions */}
        <div className="card recent-card">
          <div className="card-header">
            <h3 className="flex-center">
              <FiList size={16} />
              Recent Interactions
            </h3>
            <span className="card-header-badge">
              {totalInteractions} total
            </span>
          </div>
          <div className="card-body recent-card-body">
            {interactionsLoading ? (
              <div className="loading-overlay">
                <div className="spinner"></div>
                Loading...
              </div>
            ) : interactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon-container">
                  <FiEdit3 size={32} />
                </div>
                <h4>No interactions yet</h4>
                <p>Log your first HCP interaction using the form or AI chat</p>
                <FiChevronRight size={16} className="empty-arrow" />
              </div>
            ) : (
              <div className="interactions-list">
                {interactions.slice(0, 15).map((inter) => (
                  <InteractionCard key={inter.id} interaction={inter} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
