"use server";

import { generatePdfBill, GeneratePdfBillInput } from "@/ai/flows/generate-pdf-bill";
import { z } from "zod";

const ActionInputSchema = z.object({
  hostelName: z.string().min(2),
  studentName: z.string().min(2),
  roomNumber: z.string().min(1),
  occupantType: z.string(),
  dateOfPayment: z.date(),
  amountPaid: z.number().positive(),
  modeOfPayment: z.string(),
});

export async function createBill(data: z.infer<typeof ActionInputSchema>) {
  try {
    const validatedData = ActionInputSchema.parse(data);

    const inputForFlow: GeneratePdfBillInput = {
      ...validatedData,
      dateOfPayment: validatedData.dateOfPayment.toLocaleDateString("en-US", {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };

    const result = await generatePdfBill(inputForFlow);
    
    if (!result || !result.pdfDataUri) {
      throw new Error("PDF generation failed unexpectedly.");
    }

    return { success: true, data: result };
  } catch (error) {
    let errorMessage = "Failed to generate PDF. Please try again later.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    console.error("Error in createBill action:", error);
    return { success: false, error: errorMessage };
  }
}
