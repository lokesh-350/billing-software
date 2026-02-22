"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Download, Share2 } from "lucide-react";

type PdfPreviewProps = {
  pdfDataUri: string;
  studentName: string;
};

export function PdfPreview({ pdfDataUri, studentName }: PdfPreviewProps) {
  const { toast } = useToast();
  const safeStudentName = studentName.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  const fileName = `mth_hostel_bill_${safeStudentName}.pdf`;

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = pdfDataUri;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    try {
      // Convert data URI to blob
      const response = await fetch(pdfDataUri);
      const blob = await response.blob();
      
      const file = new File([blob], fileName, { type: "application/pdf" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Hostel Bill for ${studentName}`,
          text: `Here is the hostel bill for ${studentName}.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Sharing not supported",
          description: "Your browser does not support sharing files.",
        });
      }
    } catch (error) {
      // Handle cases where the user cancels the share dialog
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error("Error sharing PDF:", error);
        toast({
          variant: "destructive",
          title: "Failed to share",
          description: "An error occurred while trying to share the PDF.",
        });
      }
    }
  };

  const isShareSupported = typeof navigator !== 'undefined' && !!navigator.share;

  return (
    <Card className="w-full h-full flex flex-col shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Bill Preview</CardTitle>
        <CardDescription>
          Review the generated bill for {studentName} below.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <iframe
          src={pdfDataUri}
          className="w-full h-full min-h-[500px] border rounded-md"
          title="PDF Preview"
        />
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
        <Button onClick={handleDownload} className="w-full">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
        {isShareSupported && (
          <Button onClick={handleShare} variant="outline" className="w-full">
            <Share2 className="mr-2 h-4 w-4" />
            Share PDF
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
