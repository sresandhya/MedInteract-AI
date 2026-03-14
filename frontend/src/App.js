import React, { useState } from "react";
import Sidebar from "./components/Layout/Sidebar";
import Header from "./components/Layout/Header";
import LogInteractionScreen from "./components/LogInteraction/LogInteractionScreen";
import HCPDirectory from "./components/HCPDirectory/HCPDirectory";
import InteractionHistory from "./components/InteractionHistory/InteractionHistory";
import AnalyticsDashboard from "./components/Analytics/AnalyticsDashboard";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("log");

  const renderPage = () => {
    switch (activePage) {
      case "log":
        return <LogInteractionScreen />;
      case "hcps":
        return <HCPDirectory />;
      case "interactions":
        return <InteractionHistory onNavigate={setActivePage} />;
      case "analytics":
        return <AnalyticsDashboard />;
      default:
        return <LogInteractionScreen />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="main-content">
        <Header activePage={activePage} />
        {renderPage()}
      </div>
    </div>
  );
}

export default App;
