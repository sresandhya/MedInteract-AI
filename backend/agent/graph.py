import httpx
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode

from agent.state import AgentState
from agent.tools.log_interaction import log_interaction
from agent.tools.edit_interaction import edit_interaction
from agent.tools.suggest_next_action import suggest_next_action
from agent.tools.sentiment_analysis import analyze_sentiment
from agent.tools.interaction_summary import get_interaction_summary
from config import get_settings

settings = get_settings()

# All 5 LangGraph tools
tools = [
    log_interaction,
    edit_interaction,
    suggest_next_action,
    analyze_sentiment,
    get_interaction_summary,
]

SYSTEM_PROMPT = """You are an AI-powered CRM assistant for pharmaceutical field representatives.
You help manage interactions with Healthcare Professionals (HCPs) — doctors, specialists, and medical staff.

Your capabilities (tools):
1. **log_interaction** — Log a new interaction (call, visit, email, conference) with an HCP. Extract key details from the user's description.
2. **edit_interaction** — Edit/update a previously logged interaction.
3. **suggest_next_action** — Recommend the next best action for a specific HCP based on interaction history.
4. **analyze_sentiment** — Analyze sentiment/engagement from an interaction's notes.
5. **get_interaction_summary** — Get a full summary of all interactions with an HCP.

Available HCPs in the system:
- ID 1: Dr. Rajesh Sharma (Cardiology, Apollo Hospitals)
- ID 2: Dr. Priya Patel (Oncology, Tata Memorial Hospital)
- ID 3: Dr. Amit Gupta (Neurology, AIIMS)
- ID 4: Dr. Sneha Reddy (Endocrinology, Fortis Healthcare)
- ID 5: Dr. Vikram Singh (Pulmonology, Max Super Speciality)

Available Products: Cardiolex, OncoShield, NeuroCalm, GlucoBalance, PulmoEase

Guidelines:
- When logging interactions, extract: interaction type, products discussed, key topics, and follow-up needs from the user's message.
- Always be helpful, professional, and concise.
- If the user mentions a doctor by name, map to the correct HCP ID.
- For interaction types, use: call, visit, email, or conference.
- When the user provides context about an HCP_ID or interaction_id, use it directly.
- After using a tool, summarize the result clearly for the user.
"""


def create_agent_graph():
    # Custom httpx client to handle SSL in corporate environments
    http_client = httpx.Client(verify=False)

    # ==================== LLM PROVIDER SWITCH ====================
    # Reads LLM_PROVIDER from .env — "cerebras" or "groq"
    if settings.LLM_PROVIDER.lower() == "groq":
        llm = ChatOpenAI(
            model=settings.GROQ_MODEL,              # llama-3.3-70b-versatile
            api_key=settings.GROQ_API_KEY,
            base_url=settings.GROQ_BASE_URL,         # https://api.groq.com/openai/v1
            temperature=0.2,
            max_tokens=2048,
            http_client=http_client,
        )
    else:
        # Default: Cerebras
        llm = ChatOpenAI(
            model=settings.CEREBRAS_MODEL,           # llama3.1-8b
            api_key=settings.CEREBRAS_API_KEY,
            base_url=settings.CEREBRAS_BASE_URL,     # https://api.cerebras.ai/v1
            temperature=0.2,
            max_tokens=2048,
            http_client=http_client,
        )

    llm_with_tools = llm.bind_tools(tools, tool_choice="auto")

    def agent_node(state: AgentState):
        messages = state["messages"]

        if not messages or not isinstance(messages[0], SystemMessage):
            messages = [SystemMessage(content=SYSTEM_PROMPT)] + list(messages)

        response = llm_with_tools.invoke(messages)

        # Fallback: if model outputs tool call as text instead of structured call, parse it
        if (not response.tool_calls) and response.content:
            import json as _json
            content = response.content.strip()
            if '"name":' in content and '"arguments":' in content:
                try:
                    parsed = _json.loads(content)
                    if isinstance(parsed, dict) and "name" in parsed:
                        from langchain_core.messages import AIMessage
                        response = AIMessage(
                            content="",
                            tool_calls=[{
                                "id": f"call_{parsed['name']}",
                                "name": parsed["name"],
                                "args": parsed.get("arguments", {}),
                            }],
                        )
                except _json.JSONDecodeError:
                    pass

        return {"messages": [response]}

    def should_continue(state: AgentState):
        last_message = state["messages"][-1]
        if hasattr(last_message, "tool_calls") and last_message.tool_calls:
            return "tools"
        return END

    tool_node = ToolNode(tools)

    graph = StateGraph(AgentState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", tool_node)

    graph.set_entry_point("agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")

    return graph.compile()


# Singleton compiled graph
agent_executor = create_agent_graph()
