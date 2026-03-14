import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addInteraction, loadInteractions } from "../../store/interactionSlice";
import toast from "react-hot-toast";
import { FiSend, FiCalendar, FiUser, FiFileText } from "react-icons/fi";

const interactionTypes = [
  { value: "call", label: "Phone Call" },
  { value: "visit", label: "In-Person Visit" },
  { value: "email", label: "Email" },
  { value: "conference", label: "Conference/Event" },
];

export default function StructuredForm({ selectedHcpId, onSelectHcp }) {
  const dispatch = useDispatch();
  const { list: hcps } = useSelector((s) => s.hcps);
  const { products } = useSelector((s) => s.hcps);
  const { creating } = useSelector((s) => s.interactions);

  const [form, setForm] = useState({
    hcp_id: selectedHcpId || "",
    interaction_type: "visit",
    rep_name: "Field Rep",
    notes_raw: "",
    products_discussed: [],
    follow_up_date: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "hcp_id") onSelectHcp(Number(value));
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductToggle = (productName) => {
    setForm((prev) => ({
      ...prev,
      products_discussed: prev.products_discussed.includes(productName)
        ? prev.products_discussed.filter((p) => p !== productName)
        : [...prev.products_discussed, productName],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hcp_id) {
      toast.error("Please select an HCP");
      return;
    }
    if (!form.notes_raw.trim()) {
      toast.error("Please add interaction notes");
      return;
    }

    const payload = {
      ...form,
      hcp_id: Number(form.hcp_id),
      interaction_date: new Date().toISOString(),
      follow_up_date: form.follow_up_date ? new Date(form.follow_up_date).toISOString() : null,
    };

    try {
      await dispatch(addInteraction(payload)).unwrap();
      toast.success("Interaction logged successfully!");
      setForm({
        hcp_id: selectedHcpId || "",
        interaction_type: "visit",
        rep_name: "Field Rep",
        notes_raw: "",
        products_discussed: [],
        follow_up_date: "",
      });
      dispatch(loadInteractions());
    } catch (err) {
      toast.error(err || "Failed to log interaction");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {/* HCP Selector */}
        <div className="form-group">
          <label className="form-label">
            <FiUser size={14} />
            Select HCP <span className="required">*</span>
          </label>
          <select
            name="hcp_id"
            className="form-select"
            value={form.hcp_id}
            onChange={handleChange}
          >
            <option value="">-- Choose a Healthcare Professional --</option>
            {hcps.map((hcp) => (
              <option key={hcp.id} value={hcp.id}>
                Dr. {hcp.first_name} {hcp.last_name} — {hcp.specialty}
              </option>
            ))}
          </select>
        </div>

        {/* Interaction Type */}
        <div className="form-group">
          <label className="form-label">
            Interaction Type <span className="required">*</span>
          </label>
          <select
            name="interaction_type"
            className="form-select"
            value={form.interaction_type}
            onChange={handleChange}
          >
            {interactionTypes.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Rep Name */}
        <div className="form-group">
          <label className="form-label">Representative Name</label>
          <input
            type="text"
            name="rep_name"
            className="form-input"
            value={form.rep_name}
            onChange={handleChange}
            placeholder="Your name"
          />
        </div>

        {/* Follow-up Date */}
        <div className="form-group">
          <label className="form-label">
            <FiCalendar size={14} />
            Follow-up Date
          </label>
          <input
            type="date"
            name="follow_up_date"
            className="form-input"
            value={form.follow_up_date}
            onChange={handleChange}
          />
        </div>

        {/* Products Discussed */}
        <div className="form-group full-width">
          <label className="form-label">Products Discussed</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {products.map((p) => (
              <label
                key={p.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 14px",
                  borderRadius: 20,
                  border: form.products_discussed.includes(p.name)
                    ? "2px solid var(--primary)"
                    : "1.5px solid var(--gray-200)",
                  background: form.products_discussed.includes(p.name)
                    ? "var(--primary-50)"
                    : "white",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  transition: "all 0.2s",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.products_discussed.includes(p.name)}
                  onChange={() => handleProductToggle(p.name)}
                  style={{ display: "none" }}
                />
                {p.name}
              </label>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="form-group full-width">
          <label className="form-label">
            <FiFileText size={14} />
            Interaction Notes <span className="required">*</span>
          </label>
          <textarea
            name="notes_raw"
            className="form-textarea"
            value={form.notes_raw}
            onChange={handleChange}
            placeholder="Describe the interaction... What was discussed? What was the doctor's reaction? Any key outcomes?"
          />
        </div>
      </div>

      {/* Submit */}
      <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "flex-end" }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setForm({
              hcp_id: selectedHcpId || "",
              interaction_type: "visit",
              rep_name: "Field Rep",
              notes_raw: "",
              products_discussed: [],
              follow_up_date: "",
            })
          }
        >
          Clear Form
        </button>
        <button type="submit" className="btn btn-primary btn-lg" disabled={creating}>
          {creating ? (
            <>
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span>
              Logging...
            </>
          ) : (
            <>
              <FiSend size={16} />
              Log Interaction
            </>
          )}
        </button>
      </div>
    </form>
  );
}
