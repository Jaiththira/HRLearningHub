import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { CertificateTemplate, DocumentFields, DocumentType } from "@/types/hr";

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return rgb(0.145, 0.388, 0.922); // #2563EB
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return rgb(0.145, 0.388, 0.922);
  }
  return rgb(r, g, b);
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length <= maxChars) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const DOC_TITLES: Record<DocumentType, string> = {
  offer: "OFFER OF EMPLOYMENT",
  appointment: "APPOINTMENT LETTER",
  confirmation: "EMPLOYMENT CONFIRMATION LETTER",
  relieving: "RELIEVING LETTER",
  experience: "EXPERIENCE CERTIFICATE",
};

export async function generateHRDocumentPdf(
  fields: DocumentFields
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 Portrait
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const accent = hexToRgb(fields.brandColor);
  const darkText = rgb(0.09, 0.125, 0.2);
  const mutedText = rgb(0.4, 0.45, 0.52);

  // Top Accent Bar
  page.drawRectangle({
    x: 0,
    y: height - 16,
    width,
    height: 16,
    color: accent,
  });

  // Company Header
  page.drawText(fields.companyName || "Horizon Tech Solutions", {
    x: 50,
    y: height - 60,
    size: 18,
    font: fontBold,
    color: accent,
  });

  page.drawText(fields.companyAddress || "100 Innovation Drive, Suite 400", {
    x: 50,
    y: height - 78,
    size: 9.5,
    font: fontRegular,
    color: mutedText,
  });

  page.drawLine({
    start: { x: 50, y: height - 95 },
    end: { x: width - 50, y: height - 95 },
    thickness: 1,
    color: rgb(0.88, 0.9, 0.94),
  });

  // Document Title
  const title = DOC_TITLES[fields.docType];
  page.drawText(title, {
    x: 50,
    y: height - 130,
    size: 14,
    font: fontBold,
    color: darkText,
  });

  page.drawText(`Date: ${fields.issueDate}`, {
    x: width - 170,
    y: height - 130,
    size: 10,
    font: fontRegular,
    color: mutedText,
  });

  // Recipient
  let y = height - 168;
  page.drawText(`To: ${fields.candidateName || "Candidate Name"}`, {
    x: 50,
    y,
    size: 11,
    font: fontBold,
    color: darkText,
  });
  y -= 16;
  if (fields.candidateEmail) {
    page.drawText(fields.candidateEmail, {
      x: 50,
      y,
      size: 10,
      font: fontRegular,
      color: mutedText,
    });
    y -= 24;
  } else {
    y -= 14;
  }

  // Body paragraphs based on document type
  const paragraphs: string[] = [];
  const name = fields.candidateName || "Candidate";
  const role = fields.jobTitle || "Team Member";
  const dept = fields.department || "Operations";
  const company = fields.companyName || "the Company";

  if (fields.docType === "offer") {
    paragraphs.push(
      `Dear ${name},`,
      `We are pleased to extend an offer of employment for the position of ${role} in the ${dept} department at ${company}. Your skills and experience will be a valuable addition to our team.`
    );
  } else if (fields.docType === "appointment") {
    paragraphs.push(
      `Dear ${name},`,
      `Further to your acceptance of our offer, we are delighted to formally appoint you as ${role} in the ${dept} department at ${company}, effective ${fields.joiningDate}.`
    );
  } else if (fields.docType === "confirmation") {
    paragraphs.push(
      `Dear ${name},`,
      `Following the successful completion of your probationary period, we are pleased to confirm your permanent employment as ${role} in the ${dept} department at ${company}.`
    );
  } else if (fields.docType === "relieving") {
    paragraphs.push(
      `To Whom It May Concern,`,
      `This is to certify that ${name} was employed with ${company} as ${role} in the ${dept} department and has been relieved of all duties effective ${fields.lastWorkingDate || fields.issueDate} following a complete handover.`
    );
  } else {
    paragraphs.push(
      `To Whom It May Concern,`,
      `This is to certify that ${name} served with ${company} from ${fields.joiningDate} to ${fields.lastWorkingDate || fields.issueDate} as ${role} in the ${dept} department. Throughout their tenure, they demonstrated professionalism and dedication.`
    );
  }

  if (fields.customNotes.trim()) {
    paragraphs.push(fields.customNotes.trim());
  }

  for (const para of paragraphs) {
    const lines = wrapText(para, 82);
    for (const line of lines) {
      page.drawText(line, {
        x: 50,
        y,
        size: 10.5,
        font: fontRegular,
        color: darkText,
      });
      y -= 16;
    }
    y -= 8;
  }

  // Details Box
  y -= 8;
  page.drawRectangle({
    x: 50,
    y: y - 92,
    width: width - 100,
    height: 102,
    color: rgb(0.96, 0.97, 0.99),
    borderColor: rgb(0.86, 0.89, 0.94),
    borderWidth: 1,
  });

  const details = [
    ["Position / Role:", role],
    ["Department:", dept],
    [
      fields.docType === "relieving" || fields.docType === "experience"
        ? "Last Working Date:"
        : "Joining Date:",
      fields.docType === "relieving" || fields.docType === "experience"
        ? fields.lastWorkingDate || fields.issueDate
        : fields.joiningDate,
    ],
    ["Compensation:", fields.salary || "As per company policy"],
    ["Reporting Manager:", fields.managerName || "Department Head"],
  ];

  let boxY = y - 14;
  for (const [label, val] of details) {
    page.drawText(label, {
      x: 66,
      y: boxY,
      size: 9.5,
      font: fontBold,
      color: mutedText,
    });
    page.drawText(val, {
      x: 210,
      y: boxY,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    boxY -= 18;
  }

  // Signatory
  const sigY = 135;
  page.drawText("Sincerely,", {
    x: 50,
    y: sigY + 42,
    size: 10.5,
    font: fontRegular,
    color: darkText,
  });
  page.drawLine({
    start: { x: 50, y: sigY + 14 },
    end: { x: 220, y: sigY + 14 },
    thickness: 1,
    color: rgb(0.75, 0.78, 0.84),
  });
  page.drawText(fields.signatoryName || "Elena Vance", {
    x: 50,
    y: sigY,
    size: 10.5,
    font: fontBold,
    color: darkText,
  });
  page.drawText(fields.signatoryTitle || "VP of People Operations", {
    x: 50,
    y: sigY - 14,
    size: 9.5,
    font: fontRegular,
    color: mutedText,
  });

  // Footer
  page.drawText(
    `Generated by HR Learning Hub • ${fields.companyName || "Horizon Tech Solutions"}`,
    {
      x: 50,
      y: 35,
      size: 8.5,
      font: fontRegular,
      color: mutedText,
    }
  );

  return pdfDoc.save();
}

export async function generateCertificatePdf(params: {
  template: CertificateTemplate;
  learnerName: string;
  courseName: string;
  completionDate: string;
  companyName: string;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([841.89, 595.28]); // A4 Landscape
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const primary =
    params.template === "classic"
      ? rgb(0.09, 0.145, 0.33)
      : params.template === "executive"
        ? rgb(0.72, 0.53, 0.04)
        : rgb(0.145, 0.388, 0.922);

  // Outer Border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: primary,
    borderWidth: 4,
    color: rgb(1, 1, 1),
  });

  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: rgb(0.85, 0.88, 0.94),
    borderWidth: 1,
  });

  const centerText = (
    text: string,
    yPos: number,
    size: number,
    font: typeof fontBold,
    color = rgb(0.09, 0.125, 0.2)
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y: yPos,
      size,
      font,
      color,
    });
  };

  centerText(
    (params.companyName || "HR LEARNING HUB").toUpperCase(),
    height - 95,
    12,
    fontBold,
    primary
  );
  centerText(
    "CERTIFICATE OF COMPLETION",
    height - 150,
    28,
    fontBold,
    rgb(0.09, 0.145, 0.33)
  );
  centerText(
    "This is proudly presented to",
    height - 205,
    13,
    fontRegular,
    rgb(0.4, 0.45, 0.52)
  );
  centerText(
    params.learnerName || "Learner Name",
    height - 260,
    32,
    fontBold,
    primary
  );
  centerText(
    "for successfully completing the HR training program",
    height - 310,
    13,
    fontRegular,
    rgb(0.4, 0.45, 0.52)
  );
  centerText(
    params.courseName || "HR Mastery Course",
    height - 355,
    20,
    fontBold,
    rgb(0.09, 0.125, 0.2)
  );

  // Date & Signature
  page.drawText(`Completion Date: ${params.completionDate}`, {
    x: 90,
    y: 95,
    size: 11,
    font: fontRegular,
    color: rgb(0.3, 0.35, 0.42),
  });

  page.drawLine({
    start: { x: width - 270, y: 115 },
    end: { x: width - 90, y: 115 },
    thickness: 1,
    color: rgb(0.6, 0.65, 0.72),
  });
  page.drawText("Director of HR Academy", {
    x: width - 245,
    y: 95,
    size: 11,
    font: fontBold,
    color: rgb(0.09, 0.125, 0.2),
  });

  return pdfDoc.save();
}
