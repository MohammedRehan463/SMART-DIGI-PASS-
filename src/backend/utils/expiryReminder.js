const Application = require('../models/Application');
const { sendEmail } = require('./sendEmail');

// Check for expiring passes and send reminder emails
exports.checkAndSendReminders = async () => {
  try {
    const today = new Date();
    const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

    // Find passes expiring in the next 3 days that haven't received reminder
    const expiringPasses = await Application.find({
      status: 'pass_ready',
      validUntil: {
        $gte: today,
        $lte: threeDaysFromNow
      },
      reminderSent: false
    }).populate('userId', 'name email');

    console.log(`Found ${expiringPasses.length} passes expiring soon`);

    for (const application of expiringPasses) {
      const daysLeft = Math.ceil(
        (new Date(application.validUntil).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .alert-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
            .details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚍 Bus Pass Expiry Reminder</h1>
            </div>
            <div class="content">
              <p>Dear ${application.userId.name || 'Student'},</p>
              
              <div class="alert-box">
                <strong>⚠️ Your bus pass is expiring soon!</strong>
              </div>

              <p>This is a friendly reminder that your bus pass will expire in <strong>${daysLeft} day${daysLeft > 1 ? 's' : ''}</strong>.</p>

              <div class="details">
                <h3>Pass Details:</h3>
                <p><strong>Pass ID:</strong> ${application.applicationId}</p>
                <p><strong>Valid Until:</strong> ${new Date(application.validUntil).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
                <p><strong>Route:</strong> ${application.route.from} → ${application.route.to}</p>
                <p><strong>Pass Type:</strong> ${application.passType.charAt(0).toUpperCase() + application.passType.slice(1)}</p>
              </div>

              <p>To avoid any interruption in your bus service, please renew your pass before it expires.</p>

              <center>
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/student" class="button">
                  Renew Pass Now
                </a>
              </center>

              <p><strong>How to renew:</strong></p>
              <ol>
                <li>Log in to your student dashboard</li>
                <li>Click on "Renew Pass" button</li>
                <li>Select "Renewal" application type</li>
                <li>Complete the payment process</li>
              </ol>

              <div class="footer">
                <p>Smart Pass System - Automated Bus Pass Management</p>
                <p>This is an automated email. Please do not reply.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await sendEmail(
          application.userId.email,
          'Bus Pass Expiring Soon - Renew Now',
          emailHtml
        );

        // Mark reminder as sent
        application.reminderSent = true;
        await application.save();

        console.log(`Reminder sent to ${application.userId.email} for pass ${application.applicationId}`);
      } catch (emailError) {
        console.error(`Failed to send reminder to ${application.userId.email}:`, emailError);
      }
    }

    // Mark expired passes
    const expiredPasses = await Application.find({
      status: 'pass_ready',
      validUntil: { $lt: today },
      isExpired: false
    });

    for (const app of expiredPasses) {
      app.isExpired = true;
      await app.save();
    }

    console.log(`Marked ${expiredPasses.length} passes as expired`);

    return {
      remindersSent: expiringPasses.length,
      passesExpired: expiredPasses.length
    };
  } catch (error) {
    console.error('Error in checkAndSendReminders:', error);
    throw error;
  }
};
