const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    // Verify transporter configuration
    this.verifyTransporter();
  }

  async verifyTransporter() {
    try {
      await this.transporter.verify();
      console.log('✅ SMTP transporter is ready to send emails');
    } catch (error) {
      console.error('❌ SMTP transporter verification failed:', error);
    }
  }

  async sendPasswordResetOTP(email, otp, userName = 'User') {
    const subject = 'Macstrom Battle - Password Reset OTP';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-container { background: white; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; border: 2px dashed #667eea; }
          .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
          .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">${process.env.APP_NAME || 'Macstrom Battle'}</div>
          <h2>Password Reset Request</h2>
        </div>
        <div class="content">
          <p>Dear ${userName},</p>
          <p>You have requested to reset your password for your business account. Use the OTP below to proceed:</p>
          
          <div class="otp-container">
            <div class="otp-code">${otp}</div>
          </div>
          
          <p>This OTP will expire in <strong>10 minutes</strong>.</p>
          <p>If you didn't request this password reset, please ignore this email or contact our support team immediately.</p>
          
          <p>Best regards,<br>
          <strong>${process.env.FROM_NAME || 'Macstrom Battle Team'}</strong></p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || 'Macstrom Battle'}. All rights reserved.</p>
          <p>${process.env.FROM_EMAIL}</p>
        </div>
      </body>
      </html>
    `;

    try {
      const mailOptions = {
        from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: subject,
        html: html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Password reset OTP email sent to ${email}`, info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending OTP email:', error);
      return false;
    }
  }

  async sendWelcomeEmail(email, userName) {
    const subject = `Welcome to ${process.env.APP_NAME || 'Macstrom Battle'}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
          .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">${process.env.APP_NAME || 'Macstrom Battle'}</div>
          <h2>Welcome Aboard!</h2>
        </div>
        <div class="content">
          <p>Dear ${userName},</p>
          <p>Welcome to ${process.env.APP_NAME || 'Macstrom Battle'}! Your business account has been successfully created.</p>
          <p>You can now start managing your campaigns and grow your business with our platform.</p>
          <p>If you have any questions or need assistance, feel free to contact our support team.</p>
          
          <p>Best regards,<br>
          <strong>${process.env.FROM_NAME || 'Macstrom Battle Team'}</strong></p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || 'Macstrom Battle'}. All rights reserved.</p>
          <p>${process.env.FROM_EMAIL}</p>
        </div>
      </body>
      </html>
    `;

    try {
      const mailOptions = {
        from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: subject,
        html: html
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Welcome email sent to ${email}`, info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending welcome email:', error);
      return false;
    }
  }
}

module.exports = new EmailService();