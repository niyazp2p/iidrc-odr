import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactFormSchema } from "@/lib/validations/contact";

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate payload
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the highlighted fields and try again.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, phone, email, state, landmark, pincode, message, topic } =
      parsed.data;

    const receiverEmail =
      process.env.CONTACT_RECEIVER_EMAIL || "odr@iidrc.com";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      "IIDRC Resolution Desk <onboarding@resend.dev>";

    const safeName = escapeHtml(name);
    const safePhone = escapeHtml(phone);
    const safeEmail = escapeHtml(email);
    const safeState = escapeHtml(state);
    const safeLandmark = escapeHtml(landmark);
    const safePincode = escapeHtml(pincode);
    const safeTopic = topic ? escapeHtml(topic) : "General Resolution Inquiry";
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [receiverEmail],
      replyTo: email,
      subject: `New IIDRC Lead: ${name} (${state} - ${pincode})`,
      html: `
        <div style="background-color:#F4F1EA;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#0B132B;">
          <div style="max-width:600px;margin:0 auto;background-color:#0B132B;border:2px solid #C6A343;border-radius:12px;overflow:hidden;">
            
            <!-- Header -->
            <div style="padding:24px 28px;border-bottom:1px solid rgba(198,163,67,0.35);">
              <div style="font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#C6A343;">
                IIDRC • New Website Inquiry
              </div>
              <h1 style="margin:8px 0 0;font-size:22px;color:#F4F1EA;font-family:Georgia,serif;">
                ${safeName}
              </h1>
              <div style="margin-top:6px;font-size:13px;color:#C6A343;">
                Topic: ${safeTopic}
              </div>
            </div>

            <!-- Body Details -->
            <div style="padding:24px 28px;background-color:#F4F1EA;color:#0B132B;">
              <table style="width:100%;border-collapse:collapse;font-size:14px;">
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;width:130px;">Full Name</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">Phone</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);">
                    <a href="tel:+91${safePhone}" style="color:#0B132B;text-decoration:none;font-weight:bold;">+91 ${safePhone}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">Email</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);">
                    <a href="mailto:${safeEmail}" style="color:#0B132B;text-decoration:underline;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">State</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);">${safeState}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">Landmark</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);">${safeLandmark}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">Pincode</td>
                  <td style="padding:10px 0;border-bottom:1px solid rgba(11,19,43,0.12);font-weight:bold;">${safePincode}</td>
                </tr>
              </table>

              <div style="margin-top:20px;padding:16px;background-color:#0B132B;color:#F4F1EA;border-left:4px solid #C6A343;border-radius:6px;">
                <div style="font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#C6A343;margin-bottom:8px;">
                  Message Details
                </div>
                <div style="font-size:14px;line-height:1.6;">
                  ${safeMessage}
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div style="padding:16px 28px;font-size:11px;color:rgba(244,241,234,0.7);text-align:center;">
              Institutional &amp; Industrial Dispute Resolution Centre (IIDRC) • Hit Reply to respond directly to ${safeEmail}
            </div>
          </div>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to send your message right now. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        id: data?.id,
        message: "Thank you. Your inquiry has been received by IIDRC.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while submitting your request.",
      },
      { status: 500 }
    );
  }
}