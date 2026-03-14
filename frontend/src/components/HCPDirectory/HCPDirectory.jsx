import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadHCPs } from "../../store/hcpSlice";
import { FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase } from "react-icons/fi";

export default function HCPDirectory() {
  const dispatch = useDispatch();
  const { list: hcps, loading } = useSelector((s) => s.hcps);

  useEffect(() => {
    dispatch(loadHCPs());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="page-content">
        <div className="loading-overlay"><div className="spinner"></div> Loading HCPs...</div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="hcp-grid">
        {hcps.map((hcp) => (
          <div key={hcp.id} className="hcp-card">
            <div className="hcp-card-avatar">
              <FiUser size={24} />
            </div>
            <div className="hcp-card-info">
              <h4>Dr. {hcp.first_name} {hcp.last_name}</h4>
              <span className="hcp-specialty-badge">{hcp.specialty}</span>
              <div className="hcp-card-details">
                <span><FiBriefcase size={12} /> {hcp.organization}</span>
                {hcp.email && <span><FiMail size={12} /> {hcp.email}</span>}
                {hcp.phone && <span><FiPhone size={12} /> {hcp.phone}</span>}
                {hcp.address && <span><FiMapPin size={12} /> {hcp.address}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {hcps.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon"><FiUser size={48} /></div>
          <h4>No HCPs found</h4>
          <p>Healthcare professionals will appear here once seeded</p>
        </div>
      )}
    </div>
  );
}
