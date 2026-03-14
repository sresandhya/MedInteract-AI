import json
from langchain_core.tools import tool
from database.connection import SessionLocal
from database.models import Interaction, HCP


@tool
def suggest_next_action(hcp_id: str) -> str:
    """Suggest the next best action for a field representative regarding an HCP.
    Use this tool when the user asks what they should do next with a particular doctor,
    or asks for recommendations on follow-up actions.

    Args:
        hcp_id: The ID of the HCP to get suggestions for.
    """
    db = SessionLocal()
    try:
        hcp_id=int(hcp_id)
        hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
        if not hcp:
            return json.dumps({"error": f"HCP with id {hcp_id} not found."})

        interactions = (
            db.query(Interaction)
            .filter(Interaction.hcp_id == hcp_id)
            .order_by(Interaction.interaction_date.desc())
            .limit(10)
            .all()
        )

        hcp_name = f"Dr. {hcp.first_name} {hcp.last_name}"

        if not interactions:
            return json.dumps({
                "hcp_name": hcp_name,
                "specialty": hcp.specialty,
                "total_interactions": 0,
                "suggestion": f"No previous interactions found with {hcp_name}. Recommended action: Schedule an introductory visit to present your product portfolio relevant to {hcp.specialty}.",
                "priority": "high",
            })

        recent = interactions[0]
        total = len(interactions)
        all_products = []
        all_topics = []
        for i in interactions:
            if i.products_discussed:
                all_products.extend(i.products_discussed)
            if i.key_topics:
                all_topics.extend(i.key_topics)

        has_pending_followup = any(i.follow_up_actions for i in interactions if i.follow_up_actions)

        interaction_history = []
        for i in interactions[:5]:
            interaction_history.append({
                "id": i.id,
                "type": i.interaction_type,
                "date": str(i.interaction_date) if i.interaction_date else "N/A",
                "notes": (i.notes_raw or "")[:150],
                "sentiment": i.sentiment_label or "not analyzed",
                "products": i.products_discussed or [],
            })

        result = {
            "hcp_name": hcp_name,
            "specialty": hcp.specialty,
            "total_interactions": total,
            "recent_interaction_type": recent.interaction_type,
            "recent_sentiment": recent.sentiment_label or "not analyzed",
            "products_discussed_historically": list(set(all_products)),
            "has_pending_followups": has_pending_followup,
            "recent_interactions": interaction_history,
            "instruction": "Based on the interaction history above, provide a specific, actionable next-best-action recommendation for the field rep."
        }
        return json.dumps(result, default=str)

    except Exception as e:
        return json.dumps({"error": str(e)})
    finally:
        db.close()
