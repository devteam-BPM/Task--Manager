import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Creates and returns the nodemailer transporter using SMTP settings
 */
const createTransporter = () => {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

    if (!user || !pass) {
        console.warn('⚠️ [SMTP CONFIG] SMTP_USER or SMTP_PASS not set in environment. Real emails will not be sent over the wire.');
        return null;
    }

    const transportConfig = {
        host,
        port,
        secure,
        auth: {
            user,
            pass,
        },
        // For development/self-signed certs if needed
        tls: {
            rejectUnauthorized: process.env.NODE_ENV === 'production',
        },
    };

    if (process.env.SMTP_SERVICE) {
        transportConfig.service = process.env.SMTP_SERVICE;
    }

    return nodemailer.createTransport(transportConfig);
};

/**
 * Send generic email with fallback for development
 */
export const sendEmail = async ({ to, subject, html, text }) => {
    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@taskmanager.com';
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`\n================== [SMTP EMAIL LOG (DEV MOCK)] ==================`);
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Text / Preview: ${text || 'Check HTML content'}`);
        console.log(`=================================================================\n`);
        return { success: true, mocked: true };
    }

    try {
        const info = await transporter.sendMail({
            from: `"Task Manager" <${fromAddress}>`,
            to,
            subject,
            text,
            html,
        });

        console.log(`📧 [SMTP SUCCESS] Email sent to ${to}. MessageId: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`❌ [SMTP ERROR] Failed to send email to ${to}:`, error.message);
        throw error;
    }
};

/**
 * Send Password Reset OTP Email
 */
export const sendPasswordResetOtpEmail = async (toEmail, userName, otp) => {
    const subject = `Your Password Reset OTP - Task Manager`;
    const safeName = userName || 'Valued User';

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Password Reset OTP</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; }
        .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .logo { font-size: 22px; font-weight: 700; color: #1368EC; margin-bottom: 24px; display: inline-block; }
        h2 { color: #0f172a; margin-top: 0; font-size: 20px; font-weight: 600; }
        p { color: #475569; font-size: 15px; line-height: 1.6; margin: 12px 0; }
        .otp-box { background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 2px dashed #3b82f6; border-radius: 10px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #1d4ed8; font-family: 'Courier New', monospace; }
        .expiry { font-size: 13px; color: #64748b; margin-top: 8px; }
        .footer { border-top: 1px solid #e2e8f0; margin-top: 32px; padding-top: 16px; font-size: 12px; color: #94a3b8; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo">⚡ Task Manager</div>
        <h2>Password Reset Request</h2>
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>We received a request to reset your password. Use the verification code below to complete your password reset:</p>
        
        <div class="otp-box">
          <div class="otp-code">${otp}</div>
          <div class="expiry">⏱️ This code expires in 10 minutes</div>
        </div>

        <p style="color: #ef4444; font-size: 13px;"><strong>Security Note:</strong> Do not share this OTP with anyone. If you didn't request a password reset, you can safely ignore this email.</p>
        
        <div class="footer">
          &copy; ${new Date().getFullYear()} Task Manager. All rights reserved.
        </div>
      </div>
    </body>
    </html>
    `;

    const text = `Hello ${safeName},\n\nYour password reset OTP code is: ${otp}\nThis code will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.`;

    return sendEmail({ to: toEmail, subject, html, text });
};

/**
 * Send Task Assignment Email Notification
 */
export const sendTaskAssignedEmail = async ({ toEmail, memberName, taskTitle, projectName, priority, dueDate, assignedByName }) => {
    const subject = `New Task Assigned: ${taskTitle} - Task Manager`;
    const safeMemberName = memberName || 'Team Member';
    const formattedDueDate = dueDate ? new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date';

    const priorityColors = {
        Low: { bg: '#e0f2fe', text: '#0369a1' },
        Medium: { bg: '#fef3c7', text: '#b45309' },
        High: { bg: '#fee2e2', text: '#b91c1c' },
        Critical: { bg: '#fecdd3', text: '#9f1239' }
    };
    const pStyle = priorityColors[priority] || priorityColors.Medium;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Task Assigned</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; }
        .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .logo { font-size: 22px; font-weight: 700; color: #1368EC; margin-bottom: 24px; display: inline-block; }
        h2 { color: #0f172a; margin-top: 0; font-size: 20px; font-weight: 600; }
        p { color: #475569; font-size: 15px; line-height: 1.6; margin: 12px 0; }
        .card { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .task-title { font-size: 17px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
        .meta-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
        .label { color: #64748b; }
        .val { color: #0f172a; font-weight: 500; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; background-color: ${pStyle.bg}; color: ${pStyle.text}; }
        .footer { border-top: 1px solid #e2e8f0; margin-top: 32px; padding-top: 16px; font-size: 12px; color: #94a3b8; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo">⚡ Task Manager</div>
        <h2>You've been assigned to a new task!</h2>
        <p>Hello <strong>${safeMemberName}</strong>,</p>
        <p><strong>${assignedByName || 'A team manager'}</strong> has assigned you to a new task:</p>
        
        <div class="card">
          <div class="task-title">📌 ${taskTitle}</div>
          <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Project:</td>
              <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${projectName || 'General'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Priority:</td>
              <td style="padding: 6px 0; text-align: right;"><span class="badge">${priority || 'Medium'}</span></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Due Date:</td>
              <td style="padding: 6px 0; color: #0f172a; font-weight: 600; text-align: right;">${formattedDueDate}</td>
            </tr>
          </table>
        </div>

        <p>Log in to your Task Manager dashboard to view the full details and collaborate with your team.</p>
        
        <div class="footer">
          &copy; ${new Date().getFullYear()} Task Manager. All rights reserved.
        </div>
      </div>
    </body>
    </html>
    `;

    const text = `Hello ${safeMemberName},\n\nYou have been assigned to a new task: "${taskTitle}" in project "${projectName}".\nPriority: ${priority}\nDue Date: ${formattedDueDate}\nAssigned by: ${assignedByName || 'Team Manager'}\n\nPlease check your Task Manager dashboard.`;

    return sendEmail({ to: toEmail, subject, html, text });
};
