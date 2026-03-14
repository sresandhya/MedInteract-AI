import React from "react";
import { useDispatch } from "react-redux";
import { removeInteraction, loadInteractions } from "../../store/interactionSlice";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { FiTrash2, FiPhone, FiMapPin, FiMail, FiUsers, FiClock } from "react-icons/fi";

const typeIcons = {
  call: <FiPhone size={14} />,
  visit: <FiMapPin size={14} />,
  email: <FiMail size={14} />,
  conference: <FiUsers size={14} />,
};

export default function InteractionCard({ interaction }) {
  const dispatch = useDispatch();
  const {
    id, hcp, interaction_type, interaction_date, notes_raw, notes_summary,
    sentiment_label, products_discussed, follow_up_date, rep_name,
  } = interaction;

  const hcpName = hcp ? `Dr. ${hcp.first_name} ${hcp.last_name}` : "Unknown HCP";
  const dateStr = interaction_date
    ? format(new Date(interaction_date), "MMM dd, yyyy 'at' hh:mm a")
    : "N/A";

  const handleDelete = async () => {
    if (!window.confirm("Delete this interaction?")) return;
    try {
      await dispatch(removeInteraction(id)).unwrap();
      toast.success("Interaction deleted");
      dispatch(loadInteractions());
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="interaction-card">
      <div className="interaction-card-header">
        <h4>
          {typeIcons[interaction_type] || null}
          {hcpName}
          <span className={`interaction-type-badge badge-${interaction_type}`}>
            {interaction_type}
          </span>
          {sentiment_label && (
            <span className={`sentiment-badge sentiment-${sentiment_label}`}>
              {sentiment_label}
            </span>
          )}
        </h4>
        <div className="interaction-actions">
          <button className="btn btn-ghost btn-sm" onClick={handleDelete} title="Delete">
            <FiTrash2 size={14} />
          </button>
        </div>
      </div>

      <div className="interaction-card-body">
        <p>{notes_summary || notes_raw || "No notes recorded."}</p>

        {products_discussed && products_discussed.length > 0 && (
          <div style={{ marginTop: 10 }}>
            {products_discussed.map((p, i) => (
              <span key={i} className="product-tag">{p}</span>
            ))}
          </div>
        )}
      </div>

      <div className="interaction-meta">
        <span><FiClock size={12} /> {dateStr}</span>
        <span>Rep: {rep_name}</span>
        {follow_up_date && (
          <span style={{ color: "var(--warning)" }}>
            Follow-up: {format(new Date(follow_up_date), "MMM dd, yyyy")}
          </span>
        )}
        <span style={{ color: "var(--gray-400)" }}>#{id}</span>
      </div>
    </div>
  );
}
