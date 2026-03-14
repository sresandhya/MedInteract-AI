import React from "react";
import { FiCpu, FiUser } from "react-icons/fi";

const pageTitles = {
  log: "Log Interaction",
  hcps: "HCP Directory",
  interactions: "Interaction History",
  analytics: "Analytics",
};

const pageDescriptions = {
  log: "Record HCP engagements via form or AI chat",
  hcps: "Healthcare Professional contacts",
  interactions: "View and manage past interactions",
  analytics: "Performance insights and trends",
};

export default function Header({ activePage }) {
  return (
    <header className="header">
      <div className="header-left">
        <div>
          <h2>{pageTitles[activePage] || "Dashboard"}</h2>
          <span className="header-breadcrumb">
            {pageDescriptions[activePage] || ""}
          </span>
        </div>
      </div>
      <div className="header-right">
        <div className="header-badge">
          <span className="dot"></span>
          <FiCpu size={14} />
          Groq AI Active
        </div>
        <div className="header-user">
          <div className="header-user-avatar">
            <FiUser size={16} />
          </div>
          <span>Field Rep</span>
        </div>
      </div>
    </header>
  );
}
