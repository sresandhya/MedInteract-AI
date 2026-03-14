import json
from datetime import datetime
from langchain_core.tools import tool
from database.connection import SessionLocal
from database.models import Interaction, InteractionEdit, HCP


@tool
def edit_interaction(
    interaction_id: str,
    field: str,
    new_value: str,
) -> str:
    """Edit/update a previously logged interaction with an HCP.
    Use this tool when the user wants to modify, correct, or update an existing interaction record.

    Args:
        interaction_id: The ID of the interaction to edit.
        field: The field to update. One of: notes_raw, interaction_type, rep_name, products_discussed, follow_up_date, follow_up_actions.
        new_value: The new value for the field. For list fields (products_discussed, follow_up_actions), provide comma-separated values.
    """
    db = SessionLocal()
    try:
        interaction_id=int(interaction_id)
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"error": f"Interaction #{interaction_id} not found."})

        allowed_fields = ["notes_raw", "interaction_type", "rep_name", "products_discussed", "follow_up_date", "follow_up_actions"]
        if field not in allowed_fields:
            return json.dumps({"error": f"Cannot edit field '{field}'. Allowed fields: {', '.join(allowed_fields)}"})

        old_value = str(getattr(interaction, field, ""))

        if field in ["products_discussed", "follow_up_actions"]:
            parsed_value = [v.strip() for v in new_value.split(",") if v.strip()]
            setattr(interaction, field, parsed_value)
        elif field == "follow_up_date":
            try:
                setattr(interaction, field, datetime.strptime(new_value, "%Y-%m-%d"))
            except ValueError:
                return json.dumps({"error": "Invalid date format. Use YYYY-MM-DD."})
        else:
            setattr(interaction, field, new_value)

        edit_log = InteractionEdit(
            interaction_id=interaction_id,
            field_changed=field,
            old_value=old_value,
            new_value=new_value,
        )
        db.add(edit_log)
        db.commit()

        hcp = db.query(HCP).filter(HCP.id == interaction.hcp_id).first()
        hcp_name = f"Dr. {hcp.first_name} {hcp.last_name}" if hcp else "Unknown"

        result = {
            "success": True,
            "message": f"Interaction #{interaction_id} updated successfully. Field '{field}' changed.",
            "interaction_id": interaction_id,
            "hcp_name": hcp_name,
            "field_changed": field,
            "old_value": old_value,
            "new_value": new_value,
        }
        return json.dumps(result)

    except Exception as e:
        db.rollback()
        return json.dumps({"error": str(e)})
    finally:
        db.close()
