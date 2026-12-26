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
    const { name, email, phone, subject, message } = await req.json();

    const bodyText = [
      "New contact form submission:",
      `Name: ${name || "N/A"}`,
      `Email: ${email || "N/A"}`,
      `Phone: ${phone || "N/A"}`,
      `Subject: ${subject || "N/A"}`,
      `Message: ${message || "N/A"}`,
    ].join("\n");

    const results: Record<string, unknown> = {};

    // 1. Send to WhatsApp (background, customer unaware)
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
      results.whatsapp = { ok: false, reason: "Missing WhatsApp Cloud API secrets" };
    }

    // 2. Send email (backup notification)
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = Deno.env.get("ADMIN_EMAIL") || "info@justiceultimateautomobiles.com";
    const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") || "noreply@justiceultimateautomobiles.com";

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
          subject: `Contact form: ${subject || "New Inquiry"}`,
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
