import json
from datetime import datetime
from langchain_core.tools import tool
from database.connection import SessionLocal
from database.models import Interaction, HCP


def _simple_sentiment(notes: str) -> tuple:
    """Quick keyword-based sentiment analysis applied at save time.
    Returns (label, score). The LLM can refine later via analyze_sentiment tool."""
    text = notes.lower()
    positive_words = [
        "interested", "receptive", "positive", "agreed", "happy", "excited",
        "enthusiastic", "willing", "impressed", "supportive", "open",
        "appreciated", "pleased", "encouraged", "favorable", "keen",
        "looking forward", "great", "excellent", "wonderful",
    ]
    negative_words = [
        "concerned", "hesitant", "negative", "refused", "unhappy", "skeptical",
        "resistant", "declined", "worried", "frustrated", "dismissive",
        "uninterested", "doubt", "complaint", "side effect", "adverse",
        "not interested", "disappointing", "unfavorable",
    ]
    pos_count = sum(1 for w in positive_words if w in text)
    neg_count = sum(1 for w in negative_words if w in text)

    if pos_count > neg_count:
        score = min(0.5 + (pos_count * 0.1), 1.0)
        return "positive", round(score, 2)
    elif neg_count > pos_count:
        score = max(0.5 - (neg_count * 0.1), 0.0)
        return "negative", round(score, 2)
    else:
        return "neutral", 0.5


@tool
def log_interaction(
    hcp_id: str,
    interaction_type: str,
    notes: str,
    products_discussed: str = "",
    rep_name: str = "Field Rep",
    follow_up_date: str = "",
) -> str:
    """Log a new interaction with a Healthcare Professional (HCP).
    Use this tool when the user describes a meeting, call, visit, email, or conference interaction with a doctor/HCP.

    Args:
        hcp_id: The ID of the HCP (doctor) this interaction is with.
        interaction_type: Type of interaction - one of: call, visit, email, conference.
        notes: The raw notes or description of the interaction. Include what was discussed, doctor's reactions, etc.
        products_discussed: Comma-separated list of products/drugs discussed. e.g. "Cardiolex, OncoShield"
        rep_name: Name of the field representative. Default is "Field Rep".
        follow_up_date: Optional follow-up date in YYYY-MM-DD format.
    """
    db = SessionLocal()
    try:
        hcp_id=int(hcp_id)
        hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
        if not hcp:
            return json.dumps({"error": f"HCP with id {hcp_id} not found. Please provide a valid HCP ID."})

        products_list = [p.strip() for p in products_discussed.split(",") if p.strip()] if products_discussed else []

        follow_up = None
        if follow_up_date:
            try:
                follow_up = datetime.strptime(follow_up_date, "%Y-%m-%d")
            except ValueError:
                pass

        # Auto-compute sentiment from notes at save time
        sentiment_label, sentiment_score = _simple_sentiment(notes)

        interaction = Interaction(
            hcp_id=hcp_id,
            rep_name=rep_name,
            interaction_type=interaction_type,
            interaction_date=datetime.now(),
            notes_raw=notes,
            notes_summary=notes[:200] + "..." if len(notes) > 200 else notes,
            products_discussed=products_list,
            follow_up_date=follow_up,
            sentiment_label=sentiment_label,
            sentiment_score=sentiment_score,
            key_topics=[],
            follow_up_actions=[],
        )

        db.add(interaction)
        db.commit()
        db.refresh(interaction)

        result = {
            "success": True,
            "message": f"Interaction #{interaction.id} logged successfully with Dr. {hcp.first_name} {hcp.last_name}",
            "interaction_id": interaction.id,
            "hcp_name": f"Dr. {hcp.first_name} {hcp.last_name}",
            "interaction_type": interaction_type,
            "products_discussed": products_list,
            "sentiment": sentiment_label,
            "sentiment_score": sentiment_score,
            "notes": notes,
        }
        return json.dumps(result)

    except Exception as e:
        db.rollback()
        return json.dumps({"error": str(e)})
    finally:
        db.close()
