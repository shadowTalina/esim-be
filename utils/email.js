const nodemailer = require('nodemailer');
const { config } = require('../config.js');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: config.emailHost,
  port: 465,
  secure: true,
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
});

// Send verification email
const sendVerificationEmail = async (email, verificationCode) => {
  const mailOptions = {
    from: `"Asfor" <${config.emailUser}>`,
    to: email,
    subject: 'Email Verification',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333; text-align: center;">Email Verification</h1>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0 0 15px 0; color: #555;">Thank you for registering! Please use the verification code below to verify your email address:</p>
          <div style="background-color: #007bff; color: white; padding: 15px; border-radius: 5px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${verificationCode}
          </div>
          <p style="margin: 15px 0 0 0; color: #666; font-size: 14px;">This code will expire in 10 minutes.</p>
        </div>
        <p style="color: #666; text-align: center; font-size: 14px;">If you didn't create an account, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// Send password reset email
const sendResetPasswordEmail = async (email, resetToken) => {
  const mailOptions = {
    from: `"Asfor" <${config.emailUser}>`,
    to: email,
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333; text-align: center;">Password Reset Request</h1>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0 0 15px 0; color: #555;">You requested a password reset. Please copy the reset token below and use it in your app:</p>
          <div style="background-color: #28a745; color: white; padding: 15px; border-radius: 5px; text-align: center; font-size: 18px; font-weight: bold; font-family: monospace; margin: 20px 0; word-break: break-all;">
            ${resetToken}
          </div>
          <p style="margin: 15px 0 0 0; color: #666; font-size: 14px;">This token will expire in 10 minutes.</p>
          <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">Please copy this token and paste it in your app's password reset screen.</p>
        </div>
        <p style="color: #666; text-align: center; font-size: 14px;">If you didn't request this password reset, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendVerificationEmail, sendResetPasswordEmail }; 