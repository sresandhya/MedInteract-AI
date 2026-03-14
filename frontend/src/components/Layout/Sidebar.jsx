import React from "react";
import { FiActivity, FiUsers, FiCalendar, FiBarChart2 } from "react-icons/fi";

const navItems = [
  { label: "Log Interaction", icon: <FiActivity />, id: "log", description: "Form & AI Chat" },
  { label: "HCP Directory", icon: <FiUsers />, id: "hcps", description: "Manage contacts" },
  { label: "Interaction History", icon: <FiCalendar />, id: "interactions", description: "Past engagements" },
  { label: "Analytics", icon: <FiBarChart2 />, id: "analytics", description: "Insights & trends" },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>
          <span className="brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </span>
          PharmaCRM
        </h1>
        <p>HCP Engagement Platform</p>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {navItems.map((item) => (
          <div
            key={item.id}
            className={`sidebar-link ${activePage === item.id ? "active" : ""}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="link-icon">{item.icon}</span>
            <div className="link-content">
              <span className="link-label">{item.label}</span>
              <span className="link-desc">{item.description}</span>
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-badge">
          <span className="footer-dot"></span>
          LangGraph + Groq AI
        </div>
        <span className="sidebar-version">PharmaCRM v1.0</span>
      </div>
    </aside>
  );
}
