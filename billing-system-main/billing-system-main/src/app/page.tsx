"use client";

import { useState } from "react";
import { BillingForm } from "@/components/billing-form";
import { PdfPreview } from "@/components/pdf-preview";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function Home() {
  const [pdfDataUri, setPdfDataUri] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>("");

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center space-y-8">
        <div className="w-full">
          <Card className="w-full shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-3xl tracking-tight text-foreground">
                MTH Billing System
              </CardTitle>
              <CardDescription>
                Enter the details below to generate a new hostel bill.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <BillingForm
            onBillGenerated={(uri, name) => {
              setPdfDataUri(uri);
              setStudentName(name);
            }}
          />
          <div className="w-full">
            {pdfDataUri ? (
              <PdfPreview pdfDataUri={pdfDataUri} studentName={studentName} />
            ) : (
              <Card className="w-full h-full min-h-[300px] lg:min-h-0 flex items-center justify-center bg-card/50 border-2 border-dashed rounded-lg">
                <div className="text-center text-muted-foreground p-8">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-medium">PDF Preview</h3>
                  <p className="mt-1 text-sm">
                    Your generated bill will appear here once it's ready.
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
