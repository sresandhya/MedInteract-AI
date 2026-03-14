import json
from langchain_core.tools import tool
from database.connection import SessionLocal
from database.models import Interaction, HCP


@tool
def get_interaction_summary(hcp_id: str) -> str:
    """Get a comprehensive summary of all interactions with a specific HCP.
    Use this tool when the user wants a briefing, overview, or summary of their relationship
    and past interactions with a particular doctor.

    Args:
        hcp_id: The ID of the HCP to summarize interactions for.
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
            .all()
        )

        hcp_name = f"Dr. {hcp.first_name} {hcp.last_name}"

        if not interactions:
            return json.dumps({
                "hcp_name": hcp_name,
                "specialty": hcp.specialty,
                "organization": hcp.organization,
                "total_interactions": 0,
                "summary": f"No interactions recorded yet with {hcp_name}.",
            })

        all_products = []
        all_topics = []
        sentiments = []
        interaction_details = []

        for i in interactions:
            if i.products_discussed:
                all_products.extend(i.products_discussed)
            if i.key_topics:
                all_topics.extend(i.key_topics)
            if i.sentiment_label:
                sentiments.append(i.sentiment_label)
            interaction_details.append({
                "id": i.id,
                "type": i.interaction_type,
                "date": str(i.interaction_date) if i.interaction_date else "N/A",
                "notes": (i.notes_raw or "")[:200],
                "sentiment": i.sentiment_label or "not analyzed",
                "products": i.products_discussed or [],
            })

        type_counts = {}
        for i in interactions:
            t = i.interaction_type
            type_counts[t] = type_counts.get(t, 0) + 1

        result = {
            "hcp_name": hcp_name,
            "specialty": hcp.specialty,
            "organization": hcp.organization,
            "total_interactions": len(interactions),
            "interaction_type_breakdown": type_counts,
            "all_products_discussed": list(set(all_products)),
            "all_topics": list(set(all_topics)),
            "sentiment_distribution": {
                "positive": sentiments.count("positive"),
                "neutral": sentiments.count("neutral"),
                "negative": sentiments.count("negative"),
            },
            "interactions": interaction_details,
            "instruction": "Based on the data above, provide a concise executive summary of the relationship with this HCP, key topics, product interests, sentiment trends, and any recommendations."
        }
        return json.dumps(result, default=str)

    except Exception as e:
        return json.dumps({"error": str(e)})
    finally:
        db.close()
