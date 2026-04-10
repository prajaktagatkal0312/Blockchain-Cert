const { PDFDocument, rgb } = require('pdf-lib');
const QRCode = require('qrcode');

class PdfService {
  /**
   * Embeds a QR code containing the verification URL into a PDF file stream dynamically.
   * @param {Buffer} pdfBuffer - The Original uploaded PDF file buffer
   * @param {String} verifyUrl - The web URL where the cert can be proved on the portal
   * @returns {Buffer} Modified and signed PDF buffer containing the graphic payload
   */
  static async embedQRCode(pdfBuffer, verifyUrl) {
    try {
      // Load the PDF memory stream
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0]; 
      
      // Generate QR Code image array as PNG
      const qrImageBuffer = await QRCode.toBuffer(verifyUrl, {
        type: 'png',
        margin: 1,
        width: 120, // Render slightly smaller for clean embedding
        color: {
            dark: '#1F2937',  // tailwind gray-800
            light: '#FFFFFF'
        }
      });

      // Embed the generated PNG buffer mapping
      const qrImage = await pdfDoc.embedPng(qrImageBuffer);
      const { width, height } = firstPage.getSize();
      const qrDims = qrImage.scale(1.0); 
      
      // Paint QR code visually aligned at the bottom right corner
      firstPage.drawImage(qrImage, {
        x: width - qrDims.width - 50,
        y: 50,
        width: qrDims.width,
        height: qrDims.height
      });

      // Augment PDF with subtext verification header
      firstPage.drawText("Scan to Verify Authenticity", {
        x: width - qrDims.width - 50,
        y: 40,
        size: 9,
        color: rgb(0.3, 0.3, 0.3) 
      });

      // Save and serialize the modified graphic PDF
      const modifiedPdfBytes = await pdfDoc.save();
      return Buffer.from(modifiedPdfBytes);

    } catch (error) {
      console.error("PDF QR Embedded Transform Failed:", error);
      throw new Error("Unable to mutate PDF buffers to map internal QR codes.");
    }
  }
}

module.exports = PdfService;
