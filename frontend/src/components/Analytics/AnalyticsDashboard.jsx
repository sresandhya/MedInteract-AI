import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { loadInteractions } from "../../store/interactionSlice";
import { loadHCPs } from "../../store/hcpSlice";
import { FiActivity, FiUsers, FiTrendingUp, FiCalendar, FiPhone, FiMapPin, FiMail } from "react-icons/fi";

export default function AnalyticsDashboard() {
  const dispatch = useDispatch();
  const { list: interactions } = useSelector((s) => s.interactions);
  const { list: hcps } = useSelector((s) => s.hcps);

  useEffect(() => {
    dispatch(loadInteractions());
    dispatch(loadHCPs());
  }, [dispatch]);

  const total = interactions.length;
  const uniqueHcps = new Set(interactions.map((i) => i.hcp_id)).size;
  const positive = interactions.filter((i) => i.sentiment_label === "positive").length;
  const negative = interactions.filter((i) => i.sentiment_label === "negative").length;
  const neutral = interactions.filter((i) => i.sentiment_label === "neutral").length;
  const calls = interactions.filter((i) => i.interaction_type === "call").length;
  const visits = interactions.filter((i) => i.interaction_type === "visit").length;
  const emails = interactions.filter((i) => i.interaction_type === "email").length;
  const followUps = interactions.filter((i) => i.follow_up_date).length;

  const sentimentRate = total > 0 ? Math.round((positive / total) * 100) : 0;

  return (
    <div className="page-content">
      {/* KPI Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon blue"><FiActivity size={22} /></div>
          <div className="stat-info"><h4>{total}</h4><p>Total Interactions</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><FiUsers size={22} /></div>
          <div className="stat-info"><h4>{uniqueHcps}</h4><p>HCPs Engaged</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple"><FiTrendingUp size={22} /></div>
          <div className="stat-info"><h4>{sentimentRate}%</h4><p>Positive Sentiment</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><FiCalendar size={22} /></div>
          <div className="stat-info"><h4>{followUps}</h4><p>Pending Follow-ups</p></div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Interaction Types Breakdown */}
        <div className="card">
          <div className="card-header"><h3>Interaction Types</h3></div>
          <div className="card-body">
            <div className="analytics-breakdown">
              <div className="breakdown-row">
                <div className="breakdown-label"><FiMapPin size={14} /> In-Person Visits</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar green" style={{ width: `${total ? (visits / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{visits}</span>
              </div>
              <div className="breakdown-row">
                <div className="breakdown-label"><FiPhone size={14} /> Phone Calls</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar blue" style={{ width: `${total ? (calls / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{calls}</span>
              </div>
              <div className="breakdown-row">
                <div className="breakdown-label"><FiMail size={14} /> Emails</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar orange" style={{ width: `${total ? (emails / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{emails}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sentiment Breakdown */}
        <div className="card">
          <div className="card-header"><h3>Sentiment Analysis</h3></div>
          <div className="card-body">
            <div className="analytics-breakdown">
              <div className="breakdown-row">
                <div className="breakdown-label">Positive</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar green" style={{ width: `${total ? (positive / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{positive}</span>
              </div>
              <div className="breakdown-row">
                <div className="breakdown-label">Neutral</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar gray" style={{ width: `${total ? (neutral / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{neutral}</span>
              </div>
              <div className="breakdown-row">
                <div className="breakdown-label">Negative</div>
                <div className="breakdown-bar-container">
                  <div className="breakdown-bar red" style={{ width: `${total ? (negative / total) * 100 : 0}%` }}></div>
                </div>
                <span className="breakdown-value">{negative}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top HCPs */}
        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <div className="card-header"><h3>Top Engaged HCPs</h3></div>
          <div className="card-body">
            {hcps.length === 0 ? (
              <div className="empty-state"><p>No HCP data available</p></div>
            ) : (
              <div className="top-hcps-table">
                <div className="table-header-row">
                  <span>HCP Name</span>
                  <span>Specialty</span>
                  <span>Organization</span>
                  <span>Interactions</span>
                </div>
                {hcps.slice(0, 8).map((hcp) => {
                  const count = interactions.filter((i) => i.hcp_id === hcp.id).length;
                  return (
                    <div key={hcp.id} className="table-data-row">
                      <span className="table-hcp-name">Dr. {hcp.first_name} {hcp.last_name}</span>
                      <span>{hcp.specialty}</span>
                      <span>{hcp.organization}</span>
                      <span className="table-count-badge">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
