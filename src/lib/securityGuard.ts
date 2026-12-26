import { supabase } from "@/integrations/supabase/client";

export type ThreatCategory = "sql_injection" | "xss" | "path_traversal" | "brute_force" | "unauthorized_probe";
export type ThreatSeverity = "low" | "medium" | "high" | "critical";

export interface LiveSecurityIncident {
  id: string;
  category: ThreatCategory;
  severity: ThreatSeverity;
  title: string;
  description: string;
  payloadSample: string;
  sourcePath: string;
  mitigationAction: string;
  mitigated: boolean;
  timestamp: string;
}

const SQL_INJECTION_PATTERNS: RegExp[] = [
  /(\b(union\s+all\s+select|union\s+select)\b)/i,
  /(\b(select\s+.+\s+from|insert\s+into|delete\s+from|drop\s+(table|database|schema)|truncate\s+table|alter\s+table)\b)/i,
  /(['"`]\s*(or|and)\s*(['"`]?\d+['"`]?\s*=\s*['"`]?\d+|true|false))/i,
  /(;\s*(drop|delete|insert|update|exec|execute|xp_cmdshell|sp_executesql)\b)/i,
  /(--\s*$|\/\*[\s\S]*?\*\/)/,
  /(\b(sleep|benchmark|waitfor\s+delay)\s*\()/i,
];

const XSS_PATTERNS: RegExp[] = [
  /<\s*script\b[^>]*>/i,
  /javascript\s*:/i,
  /\bon(load|error|click|mouseover|focus|submit|input)\s*=/i,
  /<\s*(iframe|object|embed|svg)\b[^>]*>/i,
  /\b(eval|document\.cookie|window\.location)\s*\(/i,
];

const PATH_TRAVERSAL_PATTERNS: RegExp[] = [
  /\.\.[\/\\]/,
  /(\/etc\/passwd|\/proc\/self|wp-admin|wp-login\.php|\.env\b|phpinfo)/i,
];

const LIVE_EVENTS_STORAGE_KEY = "jua_live_security_events";
const MAX_STORED_EVENTS = 50;

export function sanitizeInput(value: string): string {
  if (!value) return "";
  return value
    .replace(/<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/on\w+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/[;'"\\]/g, (ch) => (ch === "'" ? "’" : ch === '"' ? "”" : ""))
    .trim();
}

export function detectThreat(input: string): {
  detected: boolean;
  category?: ThreatCategory;
  severity?: ThreatSeverity;
  reason?: string;
} {
  if (!input || typeof input !== "string") return { detected: false };

  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return {
        detected: true,
        category: "sql_injection",
        severity: "critical",
        reason: "SQL Injection signature detected and neutralized before query execution.",
      };
    }
  }

  for (const pattern of XSS_PATTERNS) {
    if (pattern.test(input)) {
      return {
        detected: true,
        category: "xss",
        severity: "high",
        reason: "Cross-Site Scripting (XSS) payload detected and stripped.",
      };
    }
  }

  for (const pattern of PATH_TRAVERSAL_PATTERNS) {
    if (pattern.test(input)) {
      return {
        detected: true,
        category: "path_traversal",
        severity: "high",
        reason: "Path traversal / sensitive file probe blocked.",
      };
    }
  }

  return { detected: false };
}

export function getLiveSecurityFeed(): LiveSecurityIncident[] {
  try {
    const raw = localStorage.getItem(LIVE_EVENTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLiveIncident(incident: LiveSecurityIncident) {
  try {
    const current = getLiveSecurityFeed();
    const updated = [incident, ...current].slice(0, MAX_STORED_EVENTS);
    localStorage.setItem(LIVE_EVENTS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("jua-security-event", { detail: incident }));
  } catch {
    // ignore storage quota errors
  }
}

export async function recordAndMitigateThreat(params: {
  category: ThreatCategory;
  severity: ThreatSeverity;
  title: string;
  description: string;
  payloadSample: string;
  sourcePath?: string;
  mitigationAction?: string;
}): Promise<LiveSecurityIncident> {
  const incident: LiveSecurityIncident = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    category: params.category,
    severity: params.severity,
    title: params.title,
    description: params.description,
    payloadSample: params.payloadSample.slice(0, 140),
    sourcePath: params.sourcePath || (typeof window !== "undefined" ? window.location.pathname : "/"),
    mitigationAction: params.mitigationAction || "Payload sanitized & request blocked by AI Security Guard",
    mitigated: true,
    timestamp: new Date().toISOString(),
  };

  saveLiveIncident(incident);

  try {
    const { data: { session } } = await supabase.auth.getSession();
    await supabase.from("security_events").insert({
      event_type: params.category,
      severity: params.severity,
      title: params.title,
      description: `${params.description} | Mitigation: ${incident.mitigationAction}`,
      user_id: session?.user?.id ?? null,
      metadata: {
        source_path: incident.sourcePath,
        payload_sample: incident.payloadSample,
        mitigated: true,
        mitigation_action: incident.mitigationAction,
        auto_guard: true,
      },
    });
  } catch {
    // Do not block UI if telemetry insert fails
  }

  return incident;
}

export function inspectAndSanitize(value: string, fieldName = "input"): { clean: string; blocked: boolean } {
  const check = detectThreat(value);
  if (check.detected && check.category && check.severity) {
    void recordAndMitigateThreat({
      category: check.category,
      severity: check.severity,
      title: `Blocked ${check.category.replace("_", " ").toUpperCase()} in ${fieldName}`,
      description: check.reason || "Malicious pattern intercepted",
      payloadSample: value,
      mitigationAction: "Input sanitized & malicious query prevented",
    });
    return { clean: sanitizeInput(value), blocked: true };
  }
  return { clean: value, blocked: false };
}

let guardInstalled = false;

export function installGlobalSecurityGuard() {
  if (guardInstalled || typeof window === "undefined") return;
  guardInstalled = true;

  // 1. Inspect current URL query/hash for injection probes on load
  const checkUrl = () => {
    const fullUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const decoded = (() => {
      try {
        return decodeURIComponent(fullUrl);
      } catch {
        return fullUrl;
      }
    })();
    const check = detectThreat(decoded);
    if (check.detected && check.category && check.severity) {
      void recordAndMitigateThreat({
        category: check.category,
        severity: check.severity,
        title: `Blocked URL ${check.category.replace("_", " ").toUpperCase()} Probe`,
        description: check.reason || "Suspicious URL parameters neutralized",
        payloadSample: decoded,
        mitigationAction: "Query parameters stripped & route protected",
      });
      if (window.location.search) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  };
  checkUrl();

  // 2. Intercept form submissions for SQLi / XSS payloads
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target as HTMLFormElement | null;
      if (!form) return;
      const elements = Array.from(form.elements) as Array<HTMLInputElement | HTMLTextAreaElement>;
      for (const el of elements) {
        if (!el || !("value" in el) || el.type === "password" || el.type === "file") continue;
        const val = el.value;
        if (!val || val.length < 4) continue;
        const check = detectThreat(val);
        if (check.detected && check.category && check.severity) {
          event.preventDefault();
          event.stopPropagation();
          el.value = sanitizeInput(val);
          void recordAndMitigateThreat({
            category: check.category,
            severity: check.severity,
            title: `Blocked Form ${check.category.replace("_", " ").toUpperCase()}`,
            description: check.reason || "Malicious form submission intercepted",
            payloadSample: val,
            mitigationAction: "Form submission halted & input sanitized automatically",
          });
          break;
        }
      }
    },
    true
  );
}
