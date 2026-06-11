const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

exports.generatePass = async (application) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Create PDF document
      const doc = new PDFDocument({ 
        size: 'A4', 
        margin: 50,
        bufferPages: true
      });

      const fileName = `pass_${application.applicationId}.pdf`;
      const filePath = path.join(__dirname, '../uploads/passes', fileName);

      // Pipe to file
      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // Add border
      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke();

      // Header
      doc.fontSize(24)
         .fillColor('#1e40af')
         .text('SMART PASS', { align: 'center' });
      
      doc.fontSize(14)
         .fillColor('#666')
         .text('Official Bus Pass', { align: 'center' });
      
      doc.moveDown(1);

      // Pass ID with box
      doc.fontSize(10)
         .fillColor('#000')
         .text(`Pass ID: ${application.applicationId}`, 50, doc.y, {
           width: doc.page.width - 100
         });
      
      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
      doc.moveDown(1);

      // Personal Information
      doc.fontSize(14)
         .fillColor('#1e40af')
         .text('Student Information', 50);
      
      doc.fontSize(10)
         .fillColor('#000')
         .text(`Name: ${application.personalDetails.fullName}`, 50)
         .text(`DOB: ${new Date(application.personalDetails.dateOfBirth).toLocaleDateString()}`, 50)
         .text(`Gender: ${application.personalDetails.gender}`, 50)
         .text(`Mobile: ${application.personalDetails.mobile}`, 50)
         .text(`Email: ${application.personalDetails.email}`, 50);

      doc.moveDown(1);

      // College Details
      doc.fontSize(14)
         .fillColor('#1e40af')
         .text('College Information', 50);
      
      doc.fontSize(10)
         .fillColor('#000')
         .text(`College: ${application.collegeDetails.collegeName}`, 50)
         .text(`Course & Year: ${application.collegeDetails.courseYear}`, 50)
         .text(`Student ID: ${application.collegeDetails.studentId}`, 50);
      
      doc.moveDown(1);

      // Route Information
      doc.fontSize(14)
         .fillColor('#1e40af')
         .text('Route Information', 50);
      
      doc.fontSize(10)
         .fillColor('#000')
         .text(`From: ${application.route.from}`, 50)
         .text(`To: ${application.route.to}`, 50);
      
      doc.moveDown(1);

      // Pass Details
      doc.fontSize(14)
         .fillColor('#1e40af')
         .text('Pass Details', 50);

      const passTypeMap = {
        monthly: 'Monthly',
        quarterly: 'Quarterly (3 Months)',
        yearly: 'Yearly (12 Months)'
      };
      
      const validFrom = new Date();
      const validUntil = new Date();
      
      if (application.passType === 'monthly') {
        validUntil.setMonth(validUntil.getMonth() + 1);
      } else if (application.passType === 'quarterly') {
        validUntil.setMonth(validUntil.getMonth() + 3);
      } else {
        validUntil.setFullYear(validUntil.getFullYear() + 1);
      }

      doc.fontSize(10)
         .fillColor('#000')
         .text(`Pass Type: ${passTypeMap[application.passType]}`, 50)
         .text(`Valid From: ${validFrom.toLocaleDateString()}`, 50)
         .text(`Valid Until: ${validUntil.toLocaleDateString()}`, 50)
         .text(`Amount Paid: ₹${application.payment.amount}`, 50);
      
      doc.moveDown(1);

      // Generate and add QR Code
      const qrData = JSON.stringify({
        applicationId: application.applicationId,
        studentId: application.collegeDetails.studentId,
        validUntil: validUntil.toISOString(),
        passType: application.passType
      });

      const qrCodeDataURL = await QRCode.toDataURL(qrData, {
        width: 200,
        margin: 1
      });

      const qrBuffer = Buffer.from(qrCodeDataURL.split(',')[1], 'base64');
      
      doc.text('Scan QR Code for Verification', 50);
      doc.image(qrBuffer, 50, doc.y + 10, { width: 150 });

      // Save QR code to application
      application.qrCode = qrCodeDataURL;

      // Signatures Section
      const sigY = doc.y + 170;
      
      // Principal Signature
      if (application.principalSignature) {
        try {
          const sigData = application.principalSignature.replace(/^data:image\/\w+;base64,/, '');
          const sigBuffer = Buffer.from(sigData, 'base64');
          doc.image(sigBuffer, 70, sigY, { 
            width: 150, 
            height: 60,
            fit: [150, 60]
          });
        } catch (err) {
          console.log('Error adding signature:', err);
        }
      }
      
      doc.fontSize(9)
         .fillColor('#000')
         .text('Principal Signature', 70, sigY + 65, { width: 150, align: 'center' });

      // Admin Stamp
      if (application.adminStamp) {
        try {
          const stampData = application.adminStamp.replace(/^data:image\/\w+;base64,/, '');
          const stampBuffer = Buffer.from(stampData, 'base64');
          doc.image(stampBuffer, doc.page.width - 220, sigY, { 
            width: 150, 
            height: 60,
            fit: [150, 60]
          });
        } catch (err) {
          console.log('Error adding stamp:', err);
        }
      }
      
      doc.fontSize(9)
         .fillColor('#000')
         .text('Official Stamp', doc.page.width - 220, sigY + 65, { width: 150, align: 'center' });

      // Footer
      doc.fontSize(8)
         .fillColor('#666')
         .text('This is a computer generated pass and is valid for bus travel on the specified route.', 
               50, doc.page.height - 80, { 
                 align: 'center',
                 width: doc.page.width - 100
               })
         .text('Please carry this pass during your journey and show it when requested.', {
           align: 'center',
           width: doc.page.width - 100
         });

      // Finalize PDF
      doc.end();

      writeStream.on('finish', () => {
        resolve(`/uploads/passes/${fileName}`);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });

    } catch (error) {
      console.error('PDF Generation Error:', error);
      reject(error);
    }
  });
};
