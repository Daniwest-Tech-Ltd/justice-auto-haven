# Justice Ultimate Market Agent

Searches permitted public search results for Kenyan vehicle-market signals and publishes normalized updates over `ws://host:8787/ws/market`.

```powershell
cd market-ai
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:BING_SEARCH_API_KEY = "your-key"
python market_agent.py
```

Use `wss://your-market-agent-host/ws/market` in production. Never expose the search key in browser code. The worker does not bypass authentication, paywalls, robots rules, or anti-bot controls.
