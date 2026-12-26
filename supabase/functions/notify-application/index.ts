import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { name, phone, email, carModel, message, type, details } = await req.json();

    const summaryLines = [
      `New ${type || "customer"} submission`,
      `Name: ${name || "N/A"}`,
      `Phone: ${phone || "N/A"}`,
      email ? `Email: ${email}` : null,
      carModel ? `Vehicle: ${carModel}` : null,
      details ? `Details: ${details}` : null,
      message ? `Message: ${message}` : null,
    ].filter(Boolean);

    const bodyText = summaryLines.join("\n");

    const results: Record<string, unknown> = {};

    // 1. Send WhatsApp notification in background (number kept strictly server-side)
    const waPhoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const waToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const waRecipient = Deno.env.get("WHATSAPP_ADMIN_TO") || "254701460110";

    if (waPhoneId && waToken) {
      const waRes = await fetch(`https://graph.facebook.com/v18.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${waToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: waRecipient,
          type: "text",
          text: { body: bodyText },
        }),
      });
      results.whatsapp = { ok: waRes.ok, status: waRes.status };
    } else {
      results.whatsapp = { ok: false, reason: "Missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN secret" };
    }

    // 2. Send email notification via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = Deno.env.get("ADMIN_EMAIL") || "info@justiceultimateautomobiles.com";
    const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") || "notifications@justiceultimateautomobiles.com";

    if (resendKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          subject: `New ${type || "Customer"} Submission — ${name || "Customer"}`,
          text: bodyText,
        }),
      });
      results.email = { ok: emailRes.ok, status: emailRes.status };
    } else {
      results.email = { ok: false, reason: "Missing RESEND_API_KEY secret" };
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
