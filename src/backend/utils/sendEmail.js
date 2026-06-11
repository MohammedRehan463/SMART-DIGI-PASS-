const nodemailer = require('nodemailer');

// Validate required email environment variables at startup
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  throw new Error('EMAIL_USER and EMAIL_PASS environment variables must be set. Refusing to start email service.');
}

// Create transporter with strict credentials
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send email function
exports.sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `Smart Pass System <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      html: options.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email Error:', error);
    throw error;
  }
};

// Application submitted notification
exports.sendApplicationSubmittedEmail = async (user, applicationId) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">Application Submitted Successfully</h2>
      <p>Dear ${user.name},</p>
      <p>Your bus pass application has been submitted successfully.</p>
      <p><strong>Application ID:</strong> ${applicationId}</p>
      <p>You can track your application status by logging into your account.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email: user.email,
    subject: 'Bus Pass Application Submitted',
    html
  });
};

// Payment request notification
exports.sendPaymentRequestEmail = async (user, application) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">Payment Required</h2>
      <p>Dear ${user.name},</p>
      <p>Your bus pass application has been approved. Please complete the payment to generate your pass.</p>
      <p><strong>Application ID:</strong> ${application.applicationId}</p>
      <p><strong>Amount:</strong> ₹${application.payment.amount}</p>
      <p>Please login to your account to make the payment.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email: user.email,
    subject: 'Payment Required for Bus Pass',
    html
  });
};

// Pass ready notification
exports.sendPassReadyEmail = async (user, application) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">Your Bus Pass is Ready!</h2>
      <p>Dear ${user.name},</p>
      <p>Great news! Your bus pass has been generated and is ready to download.</p>
      <p><strong>Application ID:</strong> ${application.applicationId}</p>
      <p>Please login to your account to download your bus pass.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email: user.email,
    subject: 'Your Bus Pass is Ready',
    html
  });
};

// Send OTP email for officer login
exports.sendOTPEmail = async (user, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">Login OTP Verification</h2>
      <p>Dear ${user.name},</p>
      <p>Your One-Time Password (OTP) for login is:</p>
      <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px;">
        ${otp}
      </div>
      <p style="color: #ef4444;"><strong>Important:</strong> This OTP is valid for 10 minutes only.</p>
      <p>If you did not request this OTP, please ignore this email and ensure your account is secure.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email: user.email,
    subject: 'Login OTP - Smart Pass System',
    html
  });
};

// Send verification OTP for admin registration
exports.sendVerificationOTPEmail = async (email, name, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">Email Verification</h2>
      <p>Dear ${name},</p>
      <p>Thank you for registering with Smart Pass System.</p>
      <p>Your One-Time Password (OTP) for email verification is:</p>
      <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px;">
        ${otp}
      </div>
      <p style="color: #ef4444;"><strong>Important:</strong> This OTP is valid for 10 minutes only.</p>
      <p>After verification, your account will be activated and you can login.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email,
    subject: 'Email Verification OTP - Smart Pass System',
    html
  });
};

// Send login credentials after admin approval
exports.sendAdminCredentialsEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1e40af;">✅ Email Verified - Account Activated</h2>
      <p>Dear ${user.name},</p>
      <p>Congratulations! Your email has been verified and your ${user.role} account is now active.</p>
      <p><strong>You can now login with:</strong></p>
      <div style="background: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <p style="margin: 10px 0;"><strong>Email:</strong> ${user.email}</p>
        <p style="margin: 10px 0;"><strong>Password:</strong> Use the password you set during registration</p>
        <p style="margin: 10px 0;"><strong>Role:</strong> ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
      </div>
      <p><strong>Login URL:</strong> <a href="http://localhost:3001" style="color: #1e40af;">Click here to login</a></p>
      <p style="color: #ef4444;"><strong>Security Reminder:</strong> Never share your password with anyone.</p>
      <p>Thank you for using Smart Pass System.</p>
      <hr style="border: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
    </div>
  `;

  await this.sendEmail({
    email: user.email,
    subject: 'Email Verified - Account Activated',
    html
  });
};

// Send college admin credentials after approval
exports.sendCollegeCredentialsEmail = async ({ name, email, collegeName, collegeCode, password }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <h2 style="color: #1e40af; margin-bottom: 20px;">🎉 College Registration Approved!</h2>
        <p>Dear ${name},</p>
        <p>Congratulations! Your college registration request has been approved by the Master Admin.</p>
        
        <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #1e40af; margin-top: 0;">College Details:</h3>
          <p style="margin: 10px 0;"><strong>College Name:</strong> ${collegeName}</p>
          <p style="margin: 10px 0;"><strong>College Code:</strong> ${collegeCode}</p>
        </div>

        <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h3 style="color: #d97706; margin-top: 0;">🔐 Your Login Credentials:</h3>
          <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 10px 0;"><strong>Temporary Password:</strong> <code style="background: #fff; padding: 5px 10px; border-radius: 4px; font-size: 16px;">${password}</code></p>
          <p style="margin: 10px 0;"><strong>Role:</strong> College Admin</p>
        </div>

        <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <p style="margin: 0; color: #991b1b;"><strong>⚠️ Important Security Instructions:</strong></p>
          <ul style="color: #991b1b; margin: 10px 0;">
            <li>Please change this temporary password immediately after your first login</li>
            <li>Never share your password with anyone</li>
            <li>Use OTP verification for secure login</li>
          </ul>
        </div>

        <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0369a1; margin-top: 0;">✨ What You Can Do:</h3>
          <ul style="color: #0c4a6e;">
            <li>Create Principal account for your college</li>
            <li>Create additional Admin accounts</li>
            <li>View all students registered under your college</li>
            <li>Monitor bus pass applications</li>
          </ul>
        </div>

        <p style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:3000/login" style="background: #1e40af; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Login to Your Dashboard</a>
        </p>

        <p>Thank you for choosing Smart Pass System!</p>
        <hr style="border: 1px solid #ddd; margin: 20px 0;">
        <p style="color: #666; font-size: 12px; text-align: center;">This is an automated email. Please do not reply.</p>
      </div>
    </div>
  `;

  await this.sendEmail({
    email,
    subject: '🎉 College Registration Approved - Login Credentials',
    html
  });
};

// Send depot officer credentials after approval
exports.sendDepotCredentialsEmail = async ({ name, email, depotName, depotCode, password }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
      <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <h2 style="color: #059669; margin-bottom: 20px;">🚌 Depot Registration Approved!</h2>
        <p>Dear ${name},</p>
        <p>Congratulations! Your depot registration request has been approved by the Master Admin.</p>
        
        <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #059669; margin-top: 0;">Depot Details:</h3>
          <p style="margin: 10px 0;"><strong>Depot Name:</strong> ${depotName}</p>
          <p style="margin: 10px 0;"><strong>Depot Code:</strong> ${depotCode}</p>
        </div>

        <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h3 style="color: #d97706; margin-top: 0;">🔐 Your Login Credentials:</h3>
          <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 10px 0;"><strong>Temporary Password:</strong> <code style="background: #fff; padding: 5px 10px; border-radius: 4px; font-size: 16px;">${password}</code></p>
          <p style="margin: 10px 0;"><strong>Role:</strong> Depot Officer</p>
        </div>

        <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <p style="margin: 0; color: #991b1b;"><strong>⚠️ Important Security Instructions:</strong></p>
          <ul style="color: #991b1b; margin: 10px 0;">
            <li>Please change this temporary password immediately after your first login</li>
            <li>Never share your password with anyone</li>
            <li>Use OTP verification for secure login</li>
          </ul>
        </div>

        <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0369a1; margin-top: 0;">✨ What You Can Do:</h3>
          <ul style="color: #0c4a6e;">
            <li>Review and process bus pass applications</li>
            <li>Request payments from students</li>
            <li>Generate bus passes</li>
            <li>Manage pass renewals</li>
          </ul>
        </div>

        <p style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:3000/login" style="background: #059669; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Login to Your Dashboard</a>
        </p>

        <p>Thank you for being part of Smart Pass System!</p>
        <hr style="border: 1px solid #ddd; margin: 20px 0;">
        <p style="color: #666; font-size: 12px; text-align: center;">This is an automated email. Please do not reply.</p>
      </div>
    </div>
  `;

  await this.sendEmail({
    email,
    subject: '🚌 Depot Registration Approved - Login Credentials',
    html
  });
};

