'use server';

/**
 * @fileOverview A flow to generate PDF bills from provided details using generative AI.
 *
 * - generatePdfBill - A function that generates a PDF bill.
 * - GeneratePdfBillInput - The input type for the generatePdfBill function.
 * - GeneratePdfBillOutput - The return type for the generatePdfBillOutput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {jsPDF} from 'jspdf';

const GeneratePdfBillInputSchema = z.object({
  hostelName: z.string().describe("The name of the hostel."),
  studentName: z.string().describe('The name of the student.'),
  roomNumber: z.string().describe('The room number of the student.'),
  occupantType: z.string().describe("The type of occupant."),
  dateOfPayment: z.string().describe('The date of payment.'),
  amountPaid: z.number().describe('The amount paid by the student.'),
  modeOfPayment: z.string().describe("The mode of payment."),
});
export type GeneratePdfBillInput = z.infer<typeof GeneratePdfBillInputSchema>;

const GeneratePdfBillOutputSchema = z.object({
  pdfDataUri: z.string().describe('The data URI of the generated PDF.'),
});
export type GeneratePdfBillOutput = z.infer<typeof GeneratePdfBillOutputSchema>;

export async function generatePdfBill(
  input: GeneratePdfBillInput
): Promise<GeneratePdfBillOutput> {
  return generatePdfBillFlow(input);
}

const generatePdfBillFlow = ai.defineFlow(
  {
    name: 'generatePdfBillFlow',
    inputSchema: GeneratePdfBillInputSchema,
    outputSchema: GeneratePdfBillOutputSchema,
  },
  async input => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // jsPDF has limited font support. Using a standard font that supports the Rupee symbol.
    const FONT_FAMILY = 'Times-Roman';

    // Document Properties
    doc.setProperties({
      title: 'Hostel Bill',
      author: input.hostelName,
    });

    // Colors from the theme
    const primaryColor = '#8CC695'; // HSL(124, 39%, 64%)
    const accentColor = '#68BBE3'; // HSL(207, 88%, 68%)
    const backgroundColor = '#F0F9FF';// HSL(207 91% 94%)
    const textColor = '#0C1E82'; // HSL(222, 84%, 5%)
    const mutedTextColor = '#4B5563'; // A muted text color
    const whiteColor = '#FFFFFF';

    // --- Background ---
    doc.setFillColor(backgroundColor);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    
    // --- Header ---
    doc.setFillColor(accentColor);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setFont(FONT_FAMILY, 'bold');
    doc.setFontSize(24);
    doc.setTextColor(whiteColor);
    doc.text(input.hostelName.toUpperCase(), pageWidth / 2, 20, {align: 'center'});

    doc.setFontSize(12);
    doc.setFont(FONT_FAMILY, 'normal');
    doc.text('Payment Receipt', pageWidth / 2, 30, {align: 'center'});

    // --- Bill Details Section ---
    doc.setTextColor(textColor);

    let currentY = 60;
    const lineSpacing = 9;
    const leftMargin = 20;
    const rightMargin = pageWidth - 20;
    const sectionSpacing = 15;
    
    doc.setFontSize(14);
    doc.setFont(FONT_FAMILY, 'bold');
    doc.text('Bill To:', leftMargin, currentY);
    currentY += lineSpacing * 1.5;

    doc.setFontSize(12);
    
    const detail = (label: string, value: string) => {
        doc.setFont(FONT_FAMILY, 'bold');
        doc.text(label, leftMargin, currentY);
        doc.setFont(FONT_FAMILY, 'normal');
        doc.text(value, rightMargin, currentY, {align: 'right'});
        currentY += lineSpacing;
    }

    detail('Occupant Name:', input.studentName);
    detail('Occupant Type:', input.occupantType);
    detail('Room Number:', input.roomNumber);
    
    currentY += sectionSpacing / 2;
    doc.setDrawColor(textColor);
    doc.setLineWidth(0.2);
    doc.line(leftMargin, currentY, rightMargin, currentY);
    currentY += sectionSpacing;

    // Payment Details
    doc.setFontSize(14);
    doc.setFont(FONT_FAMILY, 'bold');
    doc.text('Payment Details:', leftMargin, currentY);
    currentY += lineSpacing * 1.5;

    doc.setFontSize(12);
    detail('Date of Payment:', input.dateOfPayment);
    detail('Mode of Payment:', input.modeOfPayment);

    // --- Amount Paid Section ---
    currentY += sectionSpacing * 2;
    const amountBoxY = currentY;
    const amountBoxHeight = 30;
    const amountBoxWidth = pageWidth - (leftMargin * 2);

    doc.setFillColor(whiteColor);
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.roundedRect(leftMargin, amountBoxY, amountBoxWidth, amountBoxHeight, 3, 3, 'FD');

    const amountBoxContentY = amountBoxY + (amountBoxHeight / 2) + 3; // Vertically center
    const labelX = leftMargin + 10;
    const amountX = rightMargin - 10;

    doc.setFontSize(16);
    doc.setFont(FONT_FAMILY, 'bold');
    doc.setTextColor(textColor);
    doc.text('Amount Paid', labelX, amountBoxContentY, {align: 'left', baseline: 'middle'});
    
    const amountText = `₹ ${input.amountPaid.toFixed(2)}`;
    let amountFontSize = 22;
    doc.setFontSize(amountFontSize);

    // Dynamically adjust font size to fit
    const availableWidth = amountBoxWidth - doc.getTextWidth('Amount Paid') - 30; // some padding
    while (doc.getTextWidth(amountText) > availableWidth && amountFontSize > 8) {
        amountFontSize -= 1;
        doc.setFontSize(amountFontSize);
    }
    
    doc.setTextColor(primaryColor);
    doc.text(amountText, amountX, amountBoxContentY, {align: 'right', baseline: 'middle'});
    doc.setTextColor(textColor);

    // --- Footer ---
    const footerY = pageHeight - 30;
    doc.setFontSize(10);
    doc.setTextColor(mutedTextColor);
    doc.setFont(FONT_FAMILY, 'normal');
    doc.text(
      'Thank you for your payment!',
      pageWidth / 2,
      footerY + 15,
      {align: 'center'}
    );
    doc.setFontSize(8);
    doc.text(
      `Generated on: ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      footerY + 22,
      {align: 'center'}
    );

    const pdfDataUri = doc.output('datauristring');
    return {pdfDataUri};
  }
);
