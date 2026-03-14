from fastapi import APIRouter
from langchain_core.messages import HumanMessage, AIMessage
from schemas.interaction import ChatRequest, ChatResponse
from agent.graph import agent_executor

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("", response_model=ChatResponse)
async def chat_with_agent(request: ChatRequest):
    try:
        input_messages = [HumanMessage(content=request.message)]

        if request.hcp_id:
            context = f" [Context: Current HCP ID is {request.hcp_id}]"
            input_messages[0] = HumanMessage(content=request.message + context)

        if request.interaction_id:
            context = f" [Context: Current Interaction ID is {request.interaction_id}]"
            input_messages[0] = HumanMessage(content=input_messages[0].content + context)

        result = agent_executor.invoke({
            "messages": input_messages,
            "hcp_id": request.hcp_id,
            "interaction_id": request.interaction_id,
        })

        final_message = result["messages"][-1]
        response_text = final_message.content if hasattr(final_message, "content") else str(final_message)

        tool_calls_made = []
        for msg in result["messages"]:
            if hasattr(msg, "tool_calls") and msg.tool_calls:
                for tc in msg.tool_calls:
                    tool_calls_made.append({
                        "tool": tc["name"],
                        "args": tc["args"],
                    })

        interaction_data = None
        for msg in result["messages"]:
            if hasattr(msg, "content") and msg.content:
                content = msg.content
                if isinstance(content, str) and '"interaction_id"' in content and '"success": true' in content:
                    import json
                    try:
                        interaction_data = json.loads(content)
                    except json.JSONDecodeError:
                        pass

        return ChatResponse(
            response=response_text,
            tool_calls=tool_calls_made,
            interaction_data=interaction_data,
        )

    except Exception as e:
        return ChatResponse(
            response=f"I encountered an error: {str(e)}. Please try again.",
            tool_calls=[],
            interaction_data=None,
        )
