import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadInteractions } from "../../store/interactionSlice";
import { loadHCPs } from "../../store/hcpSlice";
import InteractionCard from "../LogInteraction/InteractionCard";
import { FiSearch, FiFilter } from "react-icons/fi";

export default function InteractionHistory({ onNavigate }) {
  const dispatch = useDispatch();
  const { list: interactions, loading } = useSelector((s) => s.interactions);
  useSelector((s) => s.hcps); // ensure HCPs are loaded for InteractionCard display
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");

  useEffect(() => {
    dispatch(loadInteractions());
    dispatch(loadHCPs());
  }, [dispatch]);

  const filtered = interactions.filter((inter) => {
    const matchesSearch = search
      ? (inter.notes_raw || "").toLowerCase().includes(search.toLowerCase()) ||
        (inter.notes_summary || "").toLowerCase().includes(search.toLowerCase()) ||
        (inter.hcp ? `${inter.hcp.first_name} ${inter.hcp.last_name}`.toLowerCase().includes(search.toLowerCase()) : false)
      : true;
    const matchesType = filterType ? inter.interaction_type === filterType : true;
    return matchesSearch && matchesType;
  });

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-header">
          <h3>All Interactions ({filtered.length})</h3>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div className="search-input-wrapper">
              <FiSearch size={14} className="search-icon" />
              <input
                type="text"
                className="form-input search-input"
                placeholder="Search interactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-wrapper">
              <FiFilter size={14} />
              <select
                className="form-select filter-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="call">Phone Call</option>
                <option value="visit">In-Person Visit</option>
                <option value="email">Email</option>
                <option value="conference">Conference</option>
              </select>
            </div>
          </div>
        </div>
        <div className="card-body" style={{ padding: 20, maxHeight: "calc(100vh - 240px)", overflowY: "auto" }}>
          {loading ? (
            <div className="loading-overlay"><div className="spinner"></div> Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FiSearch size={40} /></div>
              <h4>{search || filterType ? "No matching interactions" : "No interactions yet"}</h4>
              <p>
                {search || filterType
                  ? "Try adjusting your search or filter"
                  : "Log your first interaction to see it here"}
              </p>
              {!search && !filterType && (
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => onNavigate("log")}>
                  Log Interaction
                </button>
              )}
            </div>
          ) : (
            <div className="interactions-list">
              {filtered.map((inter) => (
                <InteractionCard key={inter.id} interaction={inter} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
