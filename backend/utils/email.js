import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'PizzaCraft <onboarding@resend.dev>';

export const sendVerificationEmail = async (email, name, token) => {
  try {
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [email],
      subject: '🍕 Verify Your PizzaCraft Account',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 32px;">🍕 PizzaCraft</h1>
            <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Welcome aboard!</p>
          </div>
          <div style="padding: 40px 30px; color: #e0e0e0;">
            <h2 style="color: #f97316; margin-top: 0;">Hey ${name}! 👋</h2>
            <p style="line-height: 1.6;">Thanks for joining PizzaCraft! Please verify your email to start ordering amazing pizzas.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verifyUrl}" style="background: linear-gradient(135deg, #f97316, #ef4444); color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; display: inline-block;">Verify My Email</a>
            </div>
            <p style="color: #999; font-size: 13px;">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('❌ Verification email error:', error);
      return false;
    }

    console.log('✅ Verification email sent:', data?.id);
    return true;
  } catch (error) {
    console.error('❌ Send verification email failed:', error.message);
    return false;
  }
};

export const sendResetPasswordEmail = async (email, name, token) => {
  try {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [email],
      subject: '🔐 Reset Your PizzaCraft Password',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 32px;">🔐 Password Reset</h1>
          </div>
          <div style="padding: 40px 30px; color: #e0e0e0;">
            <h2 style="color: #8b5cf6; margin-top: 0;">Hey ${name},</h2>
            <p style="line-height: 1.6;">We received a request to reset your password. Click the button below to set a new password.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #8b5cf6, #6366f1); color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; display: inline-block;">Reset Password</a>
            </div>
            <p style="color: #999; font-size: 13px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('❌ Reset email error:', error);
      return false;
    }

    console.log('✅ Reset email sent:', data?.id);
    return true;
  } catch (error) {
    console.error('❌ Send reset email failed:', error.message);
    return false;
  }
};

export const sendStockAlertEmail = async (lowStockItems) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error('❌ ADMIN_EMAIL not configured');
      return false;
    }

    const itemRows = lowStockItems
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #333; color: #e0e0e0;">${item.name}</td>
          <td style="padding: 12px; border-bottom: 1px solid #333; color: #e0e0e0; text-transform: capitalize;">${item.category}</td>
          <td style="padding: 12px; border-bottom: 1px solid #333; color: #ef4444; font-weight: 600;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #333; color: #f97316;">${item.threshold}</td>
        </tr>
      `
      )
      .join('');

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [adminEmail],
      subject: '⚠️ PizzaCraft - Low Stock Alert!',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Low Stock Alert</h1>
            <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">The following items need restocking</p>
          </div>
          <div style="padding: 30px;">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: rgba(249,115,22,0.2);">
                  <th style="padding: 12px; text-align: left; color: #f97316;">Item</th>
                  <th style="padding: 12px; text-align: left; color: #f97316;">Category</th>
                  <th style="padding: 12px; text-align: left; color: #f97316;">Stock</th>
                  <th style="padding: 12px; text-align: left; color: #f97316;">Threshold</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('❌ Stock alert email error:', error);
      return false;
    }

    console.log('✅ Stock alert email sent:', data?.id);
    return true;
  } catch (error) {
    console.error('❌ Stock alert email failed:', error.message);
    return false;
  }
};

export const sendOrderConfirmationEmail = async (email, name, order) => {
  try {
    const itemRows = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #333; color: #e0e0e0;">${item.pizzaName}</td>
          <td style="padding: 10px; border-bottom: 1px solid #333; color: #e0e0e0; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px; border-bottom: 1px solid #333; color: #22c55e; text-align: right;">₹${item.price * item.quantity}</td>
        </tr>
      `
      )
      .join('');

    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [email],
      subject: '🎉 Order Confirmed - PizzaCraft',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Order Confirmed!</h1>
          </div>
          <div style="padding: 30px; color: #e0e0e0;">
            <h2 style="color: #22c55e; margin-top: 0;">Thank you, ${name}!</h2>
            <p>Your order #${order._id.toString().slice(-8).toUpperCase()} has been confirmed.</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <thead>
                <tr style="background: rgba(34,197,94,0.2);">
                  <th style="padding: 10px; text-align: left; color: #22c55e;">Item</th>
                  <th style="padding: 10px; text-align: center; color: #22c55e;">Qty</th>
                  <th style="padding: 10px; text-align: right; color: #22c55e;">Price</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>
            <div style="text-align: right; font-size: 20px; color: #f97316; font-weight: 700; margin-top: 10px;">Total: ₹${order.totalAmount}</div>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('❌ Order confirmation email error:', error);
      return false;
    }

    console.log('✅ Order confirmation email sent:', data?.id);
    return true;
  } catch (error) {
    console.error('❌ Order confirmation email failed:', error.message);
    return false;
  }
};
