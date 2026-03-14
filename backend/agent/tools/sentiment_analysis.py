import json
from langchain_core.tools import tool
from database.connection import SessionLocal
from database.models import Interaction, HCP


def _analyze_sentiment_from_notes(notes: str) -> tuple:
    """Keyword-based sentiment analysis. Returns (label, score, key_phrases)."""
    text = notes.lower()
    positive_phrases = {
        "interested": "showed interest",
        "receptive": "was receptive",
        "positive": "positive attitude",
        "agreed": "agreed to proceed",
        "happy": "expressed happiness",
        "excited": "showed excitement",
        "enthusiastic": "enthusiastic response",
        "willing": "willing to try",
        "impressed": "was impressed",
        "supportive": "showed support",
        "open": "open to discussion",
        "appreciated": "appreciated the info",
        "pleased": "was pleased",
        "encouraged": "felt encouraged",
        "favorable": "favorable opinion",
        "keen": "keen interest",
        "looking forward": "looking forward",
        "great": "great response",
        "excellent": "excellent feedback",
        "asked for more": "requested more info",
        "prescribe": "willing to prescribe",
        "recommend": "open to recommending",
        "sample": "requested samples",
    }
    negative_phrases = {
        "concerned": "expressed concern",
        "hesitant": "showed hesitation",
        "negative": "negative sentiment",
        "refused": "refused engagement",
        "unhappy": "was unhappy",
        "skeptical": "showed skepticism",
        "resistant": "resistant to change",
        "declined": "declined offer",
        "worried": "expressed worry",
        "frustrated": "showed frustration",
        "dismissive": "was dismissive",
        "uninterested": "not interested",
        "doubt": "expressed doubt",
        "complaint": "raised complaint",
        "side effect": "concerns about side effects",
        "adverse": "adverse reaction concern",
        "not interested": "not interested",
        "disappointing": "found it disappointing",
    }

    found_positive = []
    found_negative = []

    for keyword, phrase in positive_phrases.items():
        if keyword in text:
            found_positive.append(phrase)

    for keyword, phrase in negative_phrases.items():
        if keyword in text:
            found_negative.append(phrase)

    pos_count = len(found_positive)
    neg_count = len(found_negative)

    if pos_count > neg_count:
        score = min(0.5 + (pos_count * 0.1), 0.95)
        return "positive", round(score, 2), found_positive
    elif neg_count > pos_count:
        score = max(0.5 - (neg_count * 0.1), 0.05)
        return "negative", round(score, 2), found_negative
    elif pos_count > 0 and pos_count == neg_count:
        return "neutral", 0.5, found_positive + found_negative
    else:
        return "neutral", 0.5, ["no strong sentiment indicators found"]


@tool
def analyze_sentiment(interaction_id: str) -> str:
    """Analyze the sentiment and engagement level of an HCP interaction.
    Use this tool when the user wants to know the sentiment, mood, or engagement level
    from a specific interaction with a doctor. This tool also saves the sentiment back to the database.

    Args:
        interaction_id: The ID of the interaction to analyze sentiment for.
    """
    db = SessionLocal()
    try:
        interaction_id=int(interaction_id)
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"error": f"Interaction #{interaction_id} not found."})

        hcp = db.query(HCP).filter(HCP.id == interaction.hcp_id).first()
        hcp_name = f"Dr. {hcp.first_name} {hcp.last_name}" if hcp else "Unknown"

        notes = interaction.notes_raw or "No notes available"

        # Perform sentiment analysis
        sentiment_label, sentiment_score, key_phrases = _analyze_sentiment_from_notes(notes)

        # SAVE sentiment back to the database
        interaction.sentiment_label = sentiment_label
        interaction.sentiment_score = sentiment_score
        db.commit()

        result = {
            "interaction_id": interaction.id,
            "hcp_name": hcp_name,
            "interaction_type": interaction.interaction_type,
            "date": str(interaction.interaction_date) if interaction.interaction_date else "N/A",
            "notes": notes,
            "products_discussed": interaction.products_discussed or [],
            "sentiment_analysis": {
                "label": sentiment_label,
                "score": sentiment_score,
                "key_phrases": key_phrases,
                "confidence": sentiment_score if sentiment_label == "positive" else (1.0 - sentiment_score) if sentiment_label == "negative" else 0.5,
            },
            "saved_to_database": True,
            "instruction": f"The sentiment has been analyzed and saved. Sentiment: {sentiment_label} (score: {sentiment_score}). Key phrases: {', '.join(key_phrases)}. Provide a natural language summary of this analysis to the user."
        }
        return json.dumps(result, default=str)

    except Exception as e:
        db.rollback()
        return json.dumps({"error": str(e)})
    finally:
        db.close()
