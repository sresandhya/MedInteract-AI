import httpx
import ssl
import os

os.environ["SSL_CERT_FILE"] = ""
os.environ["REQUESTS_CA_BUNDLE"] = ""

try:
    # Test 1: Direct HTTPS call
    resp = httpx.post(
        "https://api.cerebras.ai/v1/chat/completions",
        json={
            "model": "llama3.1-8b",
            "messages": [{"role": "user", "content": "Say hello"}],
            "max_tokens": 50,
        },
        headers={"Authorization": "Bearer csk-wvy22jr94x5tyw5njr5h6w8ypj89ryrexe6ht8tftfdfe48h"},
        verify=False,
        timeout=15.0,
    )
    print("Direct call status:", resp.status_code)
    print("Response:", resp.json()["choices"][0]["message"]["content"])
except Exception as e:
    print(f"Direct call error: {type(e).__name__}: {e}")

try:
    # Test 2: Via langchain_openai
    from langchain_openai import ChatOpenAI
    from langchain_core.messages import HumanMessage

    import httpx as _httpx
    client = _httpx.Client(verify=False)

    llm = ChatOpenAI(
        model="llama3.1-8b",
        api_key="csk-wvy22jr94x5tyw5njr5h6w8ypj89ryrexe6ht8tftfdfe48h",
        base_url="https://api.cerebras.ai/v1",
        temperature=0.3,
        max_tokens=50,
        http_client=client,
    )
    result = llm.invoke([HumanMessage(content="Say hello")])
    print("LangChain call:", result.content)
except Exception as e:
    print(f"LangChain error: {type(e).__name__}: {e}")
