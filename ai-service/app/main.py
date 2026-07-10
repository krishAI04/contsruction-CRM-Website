import json
import os
from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="BuildFlow AI Service", version="1.0.0")


class AIRequest(BaseModel):
    lead: dict[str, Any] | None = None
    raw_notes: str | None = None


def lead_snapshot(payload: AIRequest) -> dict[str, Any]:
    return payload.lead or {}


def mock_lead_score(lead: dict[str, Any]) -> dict[str, Any]:
    budget = float(lead.get("budget") or 0)
    score = 45
    if budget >= 5_000_000:
        score += 25
    elif budget >= 1_000_000:
        score += 15
    if lead.get("timeline") in {"immediate", "one_month"}:
        score += 15
    if lead.get("stage") in {"site_visit_scheduled", "site_visit_completed", "proposal_sent", "negotiation"}:
        score += 10
    return {
        "score": min(score, 95),
        "reason": "Score based on budget, urgency, current stage, and CRM notes.",
        "recommended_action": "Prioritize follow-up and move toward proposal confirmation.",
    }


def mock_follow_up(lead: dict[str, Any]) -> dict[str, Any]:
    name = lead.get("name") or "Client"
    project = lead.get("project_type") or "construction project"
    return {
        "email_message": f"Hi {name}, thank you for discussing your {project}. We can share the next steps, timeline, and estimate after confirming the site details.",
        "call_script": f"Confirm {name}'s project scope, budget comfort, timeline, site visit status, and decision process.",
        "whatsapp_text": f"Hi {name}, thanks for your interest. Can we schedule a quick call to confirm your {project} requirements and next steps?",
    }


def mock_proposal(lead: dict[str, Any]) -> dict[str, Any]:
    name = lead.get("name") or "Client"
    project = lead.get("project_type") or "Construction Project"
    budget = float(lead.get("budget") or 0)
    return {
        "title": f"{project.title()} Proposal for {name}",
        "proposal_text": (
            f"Project Understanding\n{name} is planning a {project}.\n\n"
            "Scope of Work\nSite assessment, planning, material coordination, execution milestones, and handover.\n\n"
            "Timeline\nFinal timeline depends on approved drawings, material selection, and site readiness.\n\n"
            f"Pricing\nIndicative estimate: Rs. {budget}.\n\n"
            "Terms\nFinal cost depends on site condition, selected materials, and approved scope.\n\n"
            "Next Steps\nConfirm scope and schedule the next site/proposal discussion."
        ),
        "amount": budget,
    }


def mock_meeting_summary(raw_notes: str) -> dict[str, Any]:
    return {
        "summary": raw_notes[:300] if raw_notes else "Meeting notes captured.",
        "action_items": ["Prepare estimate", "Confirm site visit", "Share next-step plan"],
        "risks": ["Budget, timeline, and scope need confirmation"],
        "next_follow_up_date": None,
    }


def gemini_or_mock(prompt: str, fallback: dict[str, Any]) -> dict[str, Any]:
    if os.getenv("AI_MODE", "mock") != "gemini" or not os.getenv("GEMINI_API_KEY"):
        return {"provider": "fastapi-mock", "fallback_used": False, "output": fallback}
    try:
        import google.generativeai as genai

        genai.configure(api_key=os.environ["GEMINI_API_KEY"])
        model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-1.5-flash"))
        response = model.generate_content(prompt + "\nReturn only valid JSON.")
        output = json.loads(response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip())
        return {"provider": "fastapi-gemini", "fallback_used": False, "output": output}
    except Exception as exc:
        return {"provider": "fastapi-mock", "fallback_used": True, "fallback_error": str(exc), "output": fallback}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ai/lead-score")
def lead_score(payload: AIRequest):
    lead = lead_snapshot(payload)
    return gemini_or_mock(
        f"Score this construction CRM lead as JSON with keys score, reason, recommended_action: {lead}",
        mock_lead_score(lead),
    )


@app.post("/ai/follow-up")
def follow_up(payload: AIRequest):
    lead = lead_snapshot(payload)
    return gemini_or_mock(
        f"Create follow-up JSON with keys email_message, call_script, whatsapp_text for lead: {lead}",
        mock_follow_up(lead),
    )


@app.post("/ai/proposal")
def proposal(payload: AIRequest):
    lead = lead_snapshot(payload)
    return gemini_or_mock(
        f"Create construction proposal JSON with keys title, proposal_text, amount for lead: {lead}",
        mock_proposal(lead),
    )


@app.post("/ai/meeting-summary")
def meeting_summary(payload: AIRequest):
    notes = payload.raw_notes or ""
    return gemini_or_mock(
        f"Summarize meeting notes as JSON with keys summary, action_items, risks, next_follow_up_date: {notes}",
        mock_meeting_summary(notes),
    )
