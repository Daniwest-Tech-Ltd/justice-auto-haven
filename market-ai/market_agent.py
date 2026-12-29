"""Justice Ultimate market worker: permitted public search + WebSocket updates."""
from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

SOURCES = ["motifiti.co.ke", "jiji.co.ke", "cheki.co.ke", "autochek.africa", "dealsonwheels.co.ke"]
MAKES = ["Toyota", "Mazda", "Honda", "Nissan", "Suzuki", "Subaru", "Volkswagen", "Peugeot", "Mitsubishi", "Mercedes-Benz"]
app = FastAPI(title="Justice Ultimate Market Intelligence")
clients: set[WebSocket] = set()


class SyncRequest(BaseModel):
    makes: list[str] | None = None
    max_results_per_query: int = 5


def parse_price(text: str) -> int | None:
    match = re.search(r"(?:KES|Ksh|KSh)\s?([0-9][0-9,]*(?:\.\d+)?\s?(?:m|million|k)?)", text, re.I)
    if not match:
        return None
    raw = match.group(1).lower().replace(",", "").strip()
    number = float(re.sub(r"[^0-9.]", "", raw))
    if "million" in raw or raw.endswith("m"):
        number *= 1_000_000
    elif raw.endswith("k"):
        number *= 1_000
    return round(number)


def normalize(item: dict[str, Any], source: str) -> dict[str, Any]:
    title = item.get("name", "Kenya vehicle listing")
    snippet = item.get("snippet", "")
    text = f"{title} {snippet}"
    make = next((candidate for candidate in MAKES if candidate.lower() in text.lower()), None)
    year = re.search(r"\b(?:19|20)\d{2}\b", text)
    town = next((name for name in ["Nairobi", "Mombasa", "Nakuru", "Eldoret", "Kisumu", "Thika", "Nyeri", "Machakos"] if name.lower() in text.lower()), None)
    return {"source": source, "source_url": item.get("url"), "title": title, "snippet": snippet, "make": make, "model_year": int(year.group(0)) if year else None, "price": parse_price(text), "location": town, "collected_at": datetime.now(timezone.utc).isoformat()}


async def search_public_web(request: SyncRequest) -> list[dict[str, Any]]:
    key = os.environ.get("BING_SEARCH_API_KEY")
    endpoint = os.environ.get("BING_SEARCH_ENDPOINT", "https://api.bing.microsoft.com/v7.0/search")
    if not key:
        raise RuntimeError("BING_SEARCH_API_KEY is not configured")
    results: list[dict[str, Any]] = []
    async with httpx.AsyncClient(timeout=20) as client:
        for make in request.makes or MAKES:
            for source in SOURCES:
                response = await client.get(endpoint, params={"q": f"site:{source} {make} car Kenya price", "count": request.max_results_per_query, "textDecorations": "false", "textFormat": "Raw"}, headers={"Ocp-Apim-Subscription-Key": key})
                response.raise_for_status()
                results.extend(normalize(item, source) for item in response.json().get("webPages", {}).get("value", []) if item.get("url"))
    return results


async def broadcast(payload: dict[str, Any]) -> None:
    for client in tuple(clients):
        try:
            await client.send_json(payload)
        except Exception:
            clients.discard(client)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "justice-market-agent"}


@app.post("/sync")
async def sync(request: SyncRequest) -> dict[str, Any]:
    listings = await search_public_web(request)
    payload = {"type": "market_sync", "status": "completed", "result_count": len(listings), "listings": listings}
    await broadcast(payload)
    return payload


@app.websocket("/ws/market")
async def market_socket(websocket: WebSocket) -> None:
    await websocket.accept()
    clients.add(websocket)
    await websocket.send_json({"type": "connected", "service": "justice-market-agent"})
    try:
        while True:
            message = await websocket.receive_json()
            if message.get("type") == "sync":
                try:
                    await websocket.send_json(await sync(SyncRequest(**message.get("options", {}))))
                except Exception as exc:
                    await websocket.send_json({"type": "market_sync", "status": "failed", "error": str(exc)})
    except WebSocketDisconnect:
        clients.discard(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", "8787")))
