import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { exportEditorPreview } from "@/lib/previewPdf";
import { certificateDrawing } from "@/lib/certificateDrawing";
import {
  CertificateTemplate,
  DEFAULT_PDF_LAYOUT,
  DEFAULT_HEADER_ELEMENT_STYLES,
  type HeaderElementKey,
  DocumentFields,
  DocumentType,
  PdfAlignment,
  PdfLayoutSettings,
} from "@/types/hr";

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

async function embedDataUrlImage(pdfDoc: PDFDocument, dataUrl: string) {
  try {
    const res = await fetch(dataUrl);
    const bytes = await res.arrayBuffer();
    if (dataUrl.startsWith("data:image/jpeg") || dataUrl.startsWith("data:image/jpg")) {
      return await pdfDoc.embedJpg(bytes);
    }
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
}

async function embedHrsLogo(
  pdfDoc: PDFDocument,
  customLogoDataUrl?: string | null,
  hideLogo?: boolean
) {
  if (hideLogo) return null;
  if (customLogoDataUrl) {
    const custom = await embedDataUrlImage(pdfDoc, customLogoDataUrl);
    if (custom) return custom;
  }
  try {
    const response = await fetch("/hrs-logo.png");
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
}

function getAlignedX(
  align: PdfAlignment,
  contentWidth: number,
  pageWidth: number,
  marginLeft: number,
  marginRight: number
): number {
  if (align === "center") {
    return marginLeft + (pageWidth - marginLeft - marginRight - contentWidth) / 2;
  }
  if (align === "right") {
    return pageWidth - marginRight - contentWidth;
  }
  return marginLeft;
}

const DOC_TITLES: Record<DocumentType, string> = {
  offer: "JOB OFFER LETTER",
  appointment: "APPOINTMENT LETTER",
  confirmation: "CONFIRMATION LETTER",
  promotion: "PROMOTION LETTER",
  relieving: "RELIEVING LETTER",
  experience: "EXPERIENCE CERTIFICATE",
};

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function generateHRDocumentPdf(
  fields: DocumentFields
): Promise<Uint8Array> {
  const previewPdf = await exportEditorPreview(JSON.stringify(fields));
  if (previewPdf) return previewPdf;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 Portrait
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const accent = hexToRgb(fields.brandColor || "#1E40AF");
  const navy = rgb(0.09, 0.145, 0.33);
  const lightBlue = rgb(0.38, 0.62, 0.92);
  const paleBlue = rgb(0.85, 0.91, 0.98);
  const darkText = rgb(0.11, 0.14, 0.22);
  const mutedText = rgb(0.38, 0.43, 0.5);

  const layout: PdfLayoutSettings = {
    ...DEFAULT_PDF_LAYOUT,
    ...(fields.layout || {}),
  };
  const templateId = layout.templateId || "blue-wave";
  const gold = rgb(0.92, 0.58, 0.08);
  const charcoal = rgb(0.16, 0.18, 0.22);

  // --- Template-specific Header & Footer Graphics ---
  if (templateId === "navy-gold") {
    try {
      const res = await fetch("/templates/navy-gold-letterhead.png");
      if (res.ok) {
        const bytes = await res.arrayBuffer();
        const bgImage = await pdfDoc.embedPng(bytes);
        page.drawImage(bgImage, { x: 0, y: 0, width, height });
      }
    } catch {
      // fall through to default if fetch fails
    }
  } else if (templateId === "custom" && layout.customTemplateDataUrl) {
    const bgImage = await embedDataUrlImage(
      pdfDoc,
      layout.customTemplateDataUrl
    );
    if (bgImage) {
      page.drawImage(bgImage, {
        x: 0,
        y: 0,
        width,
        height,
      });
    }
  } else if (templateId === "corporate-angular") {
    // Top-right orange angular bar + top-left subtle accent
    page.drawSvgPath("M 310 0 L 595.28 0 L 595.28 32 L 335 32 Z", {
      x: 0,
      y: height,
      color: gold,
    });
    page.drawSvgPath("M 0 0 L 300 0 L 325 32 L 0 32 Z", {
      x: 0,
      y: height,
      color: navy,
      opacity: 0.12,
    });
    // Bottom angular footer
    page.drawSvgPath("M 0 0 L 380 0 L 395 26 L 0 26 Z", {
      x: 0,
      y: 26,
      color: gold,
    });
    page.drawSvgPath("M 370 0 L 595.28 0 L 595.28 38 L 350 38 Z", {
      x: 0,
      y: 38,
      color: navy,
    });
  } else if (templateId === "executive-gold") {
    // Top charcoal & gold geometric bar
    page.drawSvgPath("M 0 0 L 210 0 L 235 22 L 0 22 Z", {
      x: 0,
      y: height,
      color: gold,
    });
    page.drawSvgPath("M 215 0 L 595.28 0 L 595.28 28 L 240 28 Z", {
      x: 0,
      y: height,
      color: charcoal,
    });
    // Bottom charcoal & gold geometric bar
    page.drawSvgPath("M 0 0 L 380 0 L 405 28 L 0 28 Z", {
      x: 0,
      y: 28,
      color: charcoal,
    });
    page.drawSvgPath("M 385 0 L 595.28 0 L 595.28 20 L 405 20 Z", {
      x: 0,
      y: 20,
      color: gold,
    });
  } else if (templateId === "modern-blue-corner") {
    // Top-left diagonal blue & orange corner ribbon
    page.drawSvgPath("M 0 0 L 110 0 L 0 110 Z", {
      x: 0,
      y: height,
      color: accent,
    });
    page.drawSvgPath("M 115 0 L 138 0 L 0 138 L 0 115 Z", {
      x: 0,
      y: height,
      color: gold,
      opacity: 0.85,
    });
    // Bottom-right diagonal blue & orange corner ribbon
    page.drawSvgPath("M 485 110 L 595.28 0 L 595.28 110 Z", {
      x: 0,
      y: 110,
      color: accent,
    });
    page.drawSvgPath("M 455 110 L 480 110 L 595.28 -5 L 595.28 -25 Z", {
      x: 0,
      y: 110,
      color: gold,
      opacity: 0.85,
    });
  } else if (templateId === "classic-professional") {
    // Clean executive top & bottom border rules
    page.drawRectangle({
      x: 24,
      y: 24,
      width: width - 48,
      height: height - 48,
      borderColor: accent,
      borderWidth: 1.5,
    });
    page.drawRectangle({
      x: 29,
      y: 29,
      width: width - 58,
      height: height - 58,
      borderColor: paleBlue,
      borderWidth: 0.8,
    });
  } else {
    // Default: Existing Blue Wave
    page.drawSvgPath(
      "M 320 0 C 410 14 505 58 595.28 124 L 595.28 0 Z",
      { x: 0, y: height, color: paleBlue, opacity: 0.75 }
    );
    page.drawSvgPath(
      "M 395 0 C 460 22 530 60 595.28 100 L 595.28 0 Z",
      { x: 0, y: height, color: lightBlue, opacity: 0.85 }
    );
    page.drawSvgPath(
      "M 460 0 C 512 24 556 54 595.28 76 L 595.28 0 Z",
      { x: 0, y: height, color: navy }
    );
    page.drawSvgPath(
      "M 300 0 C 400 28 500 72 595.28 134",
      { x: 0, y: height, borderColor: lightBlue, borderWidth: 0.8, opacity: 0.65 }
    );

    const waveH = 125;
    page.drawSvgPath(
      "M 0 29 C 165 101 385 107 595.28 13 L 595.28 125 L 0 125 Z",
      { x: 0, y: waveH, color: paleBlue, opacity: 0.85 }
    );
    page.drawSvgPath(
      "M 0 55 C 175 115 410 109 595.28 39 L 595.28 125 L 0 125 Z",
      { x: 0, y: waveH, color: accent, opacity: 0.92 }
    );
    page.drawSvgPath(
      "M 275 125 C 388 81 505 65 595.28 71 L 595.28 125 Z",
      { x: 0, y: waveH, color: navy }
    );
  }

  // Fine curved decorative lines at the bottom left
  if (templateId === "blue-wave") {
    const fineLines = [
      "M 0 8 C 110 40 220 112 390 118",
      "M 0 16 C 120 48 235 114 410 120",
      "M 0 24 C 130 56 250 116 430 122",
      "M 0 32 C 140 64 265 118 450 123",
    ];
    for (const path of fineLines) {
      page.drawSvgPath(path, {
        x: 0,
        y: 125,
        borderColor: lightBlue,
        borderWidth: 0.6,
        opacity: 0.55,
      });
    }
  }

  const mLeft = layout.marginLeft;
  const mRight = layout.marginRight;
  const mTop = layout.marginTop;

  const headerOffsetX = layout.headerOffsetX || 0;
  const headerOffsetY = layout.headerOffsetY || 0;

  // --- Top corporate HRS logo ---
  const logoImage = await embedHrsLogo(
    pdfDoc,
    layout.customLogoDataUrl,
    layout.hideLogo
  );
  const logoWidth = layout.logoSize;
  const logoHeight = logoImage
    ? (logoImage.height / logoImage.width) * logoWidth
    : 0;
  if (logoImage) {
    const logoX =
      getAlignedX(layout.logoAlign, logoWidth, width, mLeft, mRight) +
      layout.logoOffsetX;
    const logoY = height - mTop - logoHeight + 6 + layout.logoOffsetY;
    page.drawImage(logoImage, {
      x: logoX,
      y: logoY,
      width: logoWidth,
      height: logoHeight,
    });
  }

  // --- Company Name & Website ---
  const compNameText = (
    fields.companyName || "HORIZON TECH SOLUTIONS"
  ).toUpperCase();
  const compWebText = fields.companyWebsite || "www.horizontech.io";
  const headerStyles = layout.headerElementStyles || DEFAULT_HEADER_ELEMENT_STYLES;
  const compNameW = fontBold.widthOfTextAtSize(compNameText, headerStyles.companyName.size);
  const compWebW = fontRegular.widthOfTextAtSize(compWebText, headerStyles.companyWebsite.size);
  const headerText = (key: HeaderElementKey, text: string, left: number, right: number, baseline: number, bold = false, color = darkText) => {
    const style = headerStyles[key];
    const font = bold ? fontBold : fontRegular;
    const textWidth = font.widthOfTextAtSize(text, style.size);
    const x = style.align === "right" ? right - textWidth : style.align === "center" ? (left + right - textWidth) / 2 : left;
    page.drawText(text, {
      x: x + headerOffsetX + style.x * 0.75,
      y: baseline + headerOffsetY + style.y * 0.75,
      size: style.size,
      font,
      color,
    });
  };
  const headerLeft = logoImage && layout.logoAlign === "left" ? mLeft + logoWidth + 10 : mLeft;
  const headerRight = width - mRight - 173;
  headerText("companyName", compNameText, headerLeft, Math.max(headerLeft + compNameW, headerRight), height - mTop - headerStyles.companyName.size, true, navy);
  headerText("companyWebsite", compWebText, headerLeft, Math.max(headerLeft + compWebW, headerRight), height - mTop - headerStyles.companyName.line - headerStyles.companyWebsite.size, false, mutedText);

  // --- Company Contact Details (top-right, right-aligned, clear of waves) ---
  const contactLines = [
    fields.companyPhone || "+1 (555) 234-5678",
    fields.companyEmail || "hr@horizontech.io",
    fields.companyAddress || "100 Innovation Drive, San Francisco, CA",
  ];
  let contactY = height - Math.max(mTop + 50, 106);
  for (const [index, line] of contactLines.entries()) {
    const key = (["companyPhone", "companyEmail", "companyAddress"] as const)[index];
    headerText(key, line, width - mRight - 165, width - mRight, contactY);
    contactY -= headerStyles[key].line;
  }

  // --- Double horizontal divider ---
  const dividerY = contactY - 6 + (layout.dividerOffsetY || 0);
  const divStartX = mLeft + (layout.dividerOffsetX || 0);
  const divEndX = Math.min(
    width - mRight,
    divStartX + (layout.dividerWidth || width - mLeft - mRight)
  );
  const divColor = layout.dividerColor
    ? hexToRgb(layout.dividerColor)
    : accent;
  const divThickness = layout.dividerThickness || 1.5;
  page.drawLine({
    start: { x: divStartX, y: dividerY },
    end: { x: divEndX, y: dividerY },
    thickness: divThickness,
    color: divColor,
  });
  page.drawLine({
    start: { x: divStartX, y: dividerY - 4 },
    end: { x: divEndX, y: dividerY - 4 },
    thickness: Math.max(0.5, divThickness * 0.4),
    color: lightBlue,
  });

  // --- Document Title ---
  const title = DOC_TITLES[fields.docType];
  const titleWidth = fontBold.widthOfTextAtSize(title, 20);
  const titleY = dividerY - layout.sectionSpacing - 10 + (layout.titleOffsetY || 0);
  page.drawText(title, {
    x:
      getAlignedX(layout.titleAlign, titleWidth, width, mLeft, mRight) +
      (layout.titleOffsetX || 0),
    y: titleY,
    size: 20,
    font: fontBold,
    color: accent,
  });

  // --- Recipient & Date ---
  const recOffsetX = layout.recipientOffsetX || 0;
  const recOffsetY = layout.recipientOffsetY || 0;
  const metaY = titleY - layout.sectionSpacing - 8 + recOffsetY;
  const dateLabel = formatDisplayDate(fields.issueDate);
  const dateWidth = fontRegular.widthOfTextAtSize(dateLabel, 10);
  page.drawText(dateLabel, {
    x: width - mRight - dateWidth + recOffsetX,
    y: metaY,
    size: 10,
    font: fontRegular,
    color: darkText,
  });

  const drawRecipientLine = (
    text: string,
    yPos: number,
    size: number,
    font: typeof fontRegular,
    color = darkText
  ) => {
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: getAlignedX(layout.recipientAlign, w, width, mLeft, mRight) + recOffsetX,
      y: yPos,
      size,
      font,
      color,
    });
  };

  drawRecipientLine("To:", metaY, 10.5, fontBold, darkText);

  let y = metaY - layout.lineSpacing - 1;
  drawRecipientLine(
    fields.candidateName || "Candidate Name",
    y,
    10.5,
    fontRegular,
    darkText
  );
  y -= layout.lineSpacing;
  if (fields.candidateAddress) {
    drawRecipientLine(fields.candidateAddress, y, 9.5, fontRegular, mutedText);
    y -= layout.lineSpacing - 1;
  }
  if (fields.candidateEmail) {
    drawRecipientLine(fields.candidateEmail, y, 9.5, fontRegular, mutedText);
    y -= layout.lineSpacing - 1;
  }

  y -= Math.max(4, layout.sectionSpacing - 6) - (layout.bodyOffsetY || 0);

  // --- Document-type-specific salutation, intro, bullets, and closing ---
  const name = fields.candidateName || "Candidate";
  const role = fields.jobTitle || "Team Member";
  const prevRole = fields.previousJobTitle || "Associate";
  const dept = fields.department || "Operations";
  const company = fields.companyName || "Horizon Tech Solutions";
  const location = fields.workLocation || "Main Office";
  const salary = fields.salary || "Competitive package as per company standards";
  const joinDate = formatDisplayDate(fields.joiningDate) || fields.joiningDate;
  const lastDate =
    formatDisplayDate(fields.lastWorkingDate || fields.issueDate) ||
    fields.issueDate;

  let salutation = fields.salutationText || `Dear ${name},`;
  let intro = "";
  let bulletHeading = fields.sectionHeading || "Details:";
  let bullets: string[] = [];
  let closing = "";

  switch (fields.docType) {
    case "offer":
      intro = `We are pleased to offer you the position of ${role} in the ${dept} department at ${company}. Your skills and experience will be a valuable addition to our team.`;
      bulletHeading = fields.sectionHeading || "Offer Details:";
      bullets = [
        `Offered Position: ${role}`,
        `Department: ${dept}`,
        `Joining Date: ${joinDate}`,
        `Work Location: ${location}`,
        `Salary: ${salary}`,
        `Acceptance Deadline: ${formatDisplayDate(fields.offerDeadline) || fields.offerDeadline || "Within 7 days"}`,
      ];
      closing = `We look forward to your contribution and growth with us. Please confirm your acceptance by replying to this letter.`;
      break;
    case "appointment":
      intro = `Further to your acceptance of our offer, we are delighted to formally appoint you as ${role} in the ${dept} department at ${company}, effective ${joinDate}.`;
      bulletHeading = fields.sectionHeading || "Appointment Details:";
      bullets = [
        `Designation: ${role}`,
        `Department: ${dept}`,
        `Appointment Date: ${joinDate}`,
        `Reporting Manager: ${fields.managerName || "Department Head"}`,
        `Employment Type: ${fields.employmentType || "Full-Time"}`,
        `Probation Period: ${fields.probationPeriod || "3 Months"}`,
        `Work Location: ${location}`,
      ];
      closing = `Your employment will be governed by the company's standard policies and code of conduct. Welcome to ${company}!`;
      break;
    case "confirmation":
      intro = `Following the successful completion of your probationary period, we are pleased to confirm your permanent employment as ${role} at ${company}.`;
      bulletHeading = fields.sectionHeading || "Confirmation Details:";
      bullets = [
        `Current Designation: ${role}`,
        `Joining Date: ${joinDate}`,
        `Confirmation Date: ${formatDisplayDate(fields.confirmationDate) || dateLabel}`,
      ];
      closing =
        fields.detailsSummary ||
        `We appreciate your dedication and look forward to your continued success with ${company}.`;
      break;
    case "promotion":
      intro = `In recognition of your outstanding performance, leadership, and contributions to ${company}, we are thrilled to inform you of your promotion from ${prevRole} to ${role}.`;
      bulletHeading = fields.sectionHeading || "Promotion Details:";
      bullets = [
        `Previous Designation: ${prevRole}`,
        `New Designation: ${role}`,
        `Promotion Effective Date: ${joinDate}`,
        `Revised Salary: ${salary}`,
      ];
      closing =
        fields.detailsSummary ||
        `Congratulations on this well-deserved milestone! We are excited to see you thrive in your new role.`;
      break;
    case "relieving":
      salutation = fields.salutationText || "To Whom It May Concern,";
      intro = `This is to certify that ${name} was employed with ${company} as ${role} and has been relieved of all duties effective ${lastDate}.`;
      bulletHeading = fields.sectionHeading || "Relieving Details:";
      bullets = [
        `Employee Name: ${name}`,
        `Designation: ${role}`,
        `Joining Date: ${joinDate}`,
        `Last Working Date: ${lastDate}`,
        `Handover: ${fields.handoverDetails || "Completed and approved"}`,
      ];
      closing =
        fields.detailsSummary ||
        `We thank ${name} for their contributions and wish them every success in their future endeavors.`;
      break;
    case "experience":
      salutation = fields.salutationText || "To Whom It May Concern,";
      intro = `This is to certify that ${name} served with ${company} from ${joinDate} to ${lastDate} as ${role} in the ${dept} department.`;
      bulletHeading = fields.sectionHeading || "Service Record:";
      bullets = [
        `Employee Name: ${name}`,
        `Designation: ${role}`,
        `Department: ${dept}`,
        `Employment Start Date: ${joinDate}`,
        `Employment End Date: ${lastDate}`,
      ];
      closing =
        fields.detailsSummary ||
        `Throughout their tenure, they demonstrated professionalism, integrity, and strong domain expertise. We wish ${name} continued success.`;
      break;
  }

  const minBodyY = 205; // Reserve space for signature & bottom wave

  const drawBodyLine = (
    text: string,
    yPos: number,
    size: number,
    font: typeof fontRegular,
    color = darkText,
    extraIndent = 0
  ) => {
    const w = font.widthOfTextAtSize(text, size);
    const baseX =
      getAlignedX(layout.bodyAlign, w, width, mLeft, mRight) +
      (layout.bodyOffsetX || 0);
    const x = layout.bodyAlign === "left" ? baseX + extraIndent : baseX;
    page.drawText(text, { x, y: yPos, size, font, color });
  };

  // Salutation
  drawBodyLine(salutation, y, 10.5, fontBold, darkText);
  y -= 20;

  // Intro paragraph (use editable openingParagraph if provided)
  const finalIntro = fields.openingParagraph?.trim() || intro;
  for (const line of wrapText(finalIntro, 84)) {
    if (y < minBodyY) break;
    drawBodyLine(line, y, 10, fontRegular, darkText);
    y -= 15;
  }
  y -= 10;

  // Bulleted Details
  if (y >= minBodyY) {
    drawBodyLine(bulletHeading, y, 10, fontBold, darkText);
    y -= 16;
    for (const b of bullets) {
      if (y < minBodyY) break;
      drawBodyLine(`•  ${b}`, y, 10, fontRegular, darkText, 12);
      y -= 15;
    }
    y -= 10;
  }

  // Closing paragraph (use editable detailsSummary if provided)
  const finalClosing = fields.detailsSummary?.trim() || closing;
  for (const line of wrapText(finalClosing, 84)) {
    if (y < minBodyY) break;
    drawBodyLine(line, y, 10, fontRegular, darkText);
    y -= 15;
  }

  // Custom notes
  if (fields.customNotes.trim() && y >= minBodyY + 15) {
    y -= 6;
    for (const line of wrapText(fields.customNotes.trim(), 84)) {
      if (y < minBodyY) break;
      drawBodyLine(line, y, 9.5, fontRegular, mutedText);
      y -= 14;
    }
  }

  // --- Single HR Signature Block ---
  const sigBlockWidth = 155;
  const sigX =
    getAlignedX(layout.signatureAlign, sigBlockWidth, width, mLeft, mRight) +
    layout.signatureOffsetX;
  const sigY = Math.max(layout.marginBottom + 80, 136) + layout.signatureOffsetY;

  page.drawText("Sincerely,", {
    x: sigX,
    y: sigY + 52,
    size: 10,
    font: fontBold,
    color: darkText,
  });

  const customSigImage = layout.customSignatureDataUrl
    ? await embedDataUrlImage(pdfDoc, layout.customSignatureDataUrl)
    : null;

  if (customSigImage) {
    const sigImgW = layout.signatureSize;
    const sigImgH = Math.min(
      34,
      (customSigImage.height / customSigImage.width) * sigImgW
    );
    page.drawImage(customSigImage, {
      x: sigX,
      y: sigY + 18,
      width: sigImgW,
      height: sigImgH,
    });
  } else {
    // Stylized handwritten signature flourish (SVG y goes downward from y)
    page.drawSvgPath(
      "M 4 22 C 12 4 26 2 22 18 C 18 30 34 24 42 14 C 48 6 54 18 62 15 C 70 12 78 18 92 12",
      {
        x: sigX,
        y: sigY + 46,
        borderColor: navy,
        borderWidth: 1.4,
      }
    );
  }

  page.drawLine({
    start: { x: sigX, y: sigY + 14 },
    end: { x: sigX + sigBlockWidth, y: sigY + 14 },
    thickness: 0.9,
    color: rgb(0.65, 0.7, 0.78),
  });
  page.drawText(fields.signatoryName || "Elena Vance", {
    x: sigX,
    y: sigY,
    size: 10.5,
    font: fontBold,
    color: darkText,
  });
  page.drawText(fields.signatoryTitle || "VP of People Operations", {
    x: sigX,
    y: sigY - 14,
    size: 9.5,
    font: fontRegular,
    color: mutedText,
  });

  return pdfDoc.save();
}

export async function generateCertificatePdf(params: {
  template: CertificateTemplate;
  learnerName: string;
  courseName: string;
  completionDate: string;
  companyName: string;
}, onPreview?: (svg: string) => void): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const drawing = certificateDrawing(pdfDoc.addPage([841.89, 595.28]));
  const page = drawing.page;
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerifItalic = await pdfDoc.embedFont(
    StandardFonts.TimesRomanBoldItalic
  );

  const navy = params.template === "modern" ? rgb(0.12, 0.34, 0.82) : rgb(0.075, 0.145, 0.34);
  const gold = params.template === "modern" ? rgb(0.22, 0.63, 0.92)
    : params.template === "classic" ? rgb(0.075, 0.145, 0.34) : rgb(0.84, 0.63, 0.18);
  const darkText = rgb(0.11, 0.13, 0.18);
  const mutedText = rgb(0.36, 0.4, 0.47);

  // Clean white background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(1, 1, 1),
  });

  // Open corner frame inspired by the reference certificate.
  // Keep the center clear for the existing certificate content.
  if (params.template === "classic") {
    const teal = rgb(0, 0.68, 0.60);
    const blue = rgb(0.04, 0.43, 0.82);
    const violet = rgb(0.20, 0.08, 0.66);
    page.drawSvgPath("M 20 14 L 175 14 L 160 33 L 39 33 L 39 140 L 20 159 Z", {
      x: 0, y: height, color: teal,
    });
    page.drawSvgPath("M 115 14 L 175 14 L 160 33 L 100 33 Z", {
      x: 0, y: height, color: blue,
    });
    page.drawLine({ start: { x: width - 185, y: height - 29 }, end: { x: width - 29, y: height - 29 }, thickness: 3, color: violet });
    page.drawLine({ start: { x: width - 29, y: height - 29 }, end: { x: width - 29, y: height - 170 }, thickness: 3, color: violet });
    page.drawLine({ start: { x: 35, y: 35 }, end: { x: 35, y: 175 }, thickness: 3, color: violet });
    page.drawLine({ start: { x: 35, y: 35 }, end: { x: 190, y: 35 }, thickness: 3, color: violet });
    page.drawSvgPath("M 0 578 L 163 578 L 163 436 L 144 455 L 144 559 L 18 559 Z", {
      x: width - 183, y: height, color: blue,
    });
    page.drawSvgPath("M 0 578 L 79 578 L 95 559 L 18 559 Z", {
      x: width - 183, y: height, color: teal,
    });
  } else {
  const cornerAccent = params.template === "modern" ? rgb(0, 0.66, 0.62)
    : params.template === "classic" ? rgb(0.08, 0.35, 0.70) : gold;
  const cornerBlue = params.template === "executive" ? navy : rgb(0.20, 0.08, 0.65);
  page.drawSvgPath("M 0 0 L 155 0 L 140 19 L 19 19 L 19 126 L 0 145 Z", {
    x: 20, y: height - 14, color: cornerAccent,
  });
  page.drawLine({ start: { x: width - 185, y: height - 29 }, end: { x: width - 29, y: height - 29 }, thickness: 3, color: cornerBlue });
  page.drawLine({ start: { x: width - 29, y: height - 29 }, end: { x: width - 29, y: height - 170 }, thickness: 3, color: cornerBlue });
  page.drawLine({ start: { x: 35, y: 35 }, end: { x: 35, y: 175 }, thickness: 3, color: cornerBlue });
  page.drawLine({ start: { x: 35, y: 35 }, end: { x: 190, y: 35 }, thickness: 3, color: cornerBlue });
  page.drawSvgPath("M 0 0 L 145 0 L 145 -145 L 126 -126 L 126 -19 L 16 -19 Z", {
    x: width - 165, y: 33, color: cornerAccent,
  });
  }

  const contentCenterX = width / 2;
  const centerContent = (
    text: string,
    yPos: number,
    size: number,
    font: typeof fontBold,
    color = darkText
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: contentCenterX - textWidth / 2,
      y: yPos,
      size,
      font,
      color,
    });
  };

  // Official Company Logo & Name prominently at the top
  const certLogo = await embedHrsLogo(pdfDoc);
  const companyTitle = (
    params.companyName || "HORIZON TECH SOLUTIONS"
  ).toUpperCase();
  const companyTitleW = fontBold.widthOfTextAtSize(companyTitle, 13);
  if (certLogo) {
    const logoW = 36;
    const logoH = (certLogo.height / certLogo.width) * logoW;
    const totalHeaderW = logoW + 10 + companyTitleW;
    const headerStartX = contentCenterX - totalHeaderW / 2;
    page.drawImage(certLogo, {
      x: headerStartX,
      y: height - 52 - logoH / 2,
      width: logoW,
      height: logoH,
    });
    page.drawText(companyTitle, {
      x: headerStartX + logoW + 10,
      y: height - 56,
      size: 13,
      font: fontBold,
      color: navy,
    });
  } else {
    centerContent(companyTitle, height - 56, 13, fontBold, navy);
  }

  centerContent("CERTIFICATE OF ACHIEVEMENT", height - 132, 30, fontRegular, darkText);

  centerContent(
    "THIS CERTIFICATE IS PRESENTED TO",
    height - 212,
    11.5,
    fontRegular,
    mutedText
  );

  // Recipient Name in elegant italic serif
  centerContent(
    params.learnerName || "Learner Name",
    height - 266,
    36,
    params.template === "modern" ? fontBold : fontSerifItalic,
    navy
  );

  centerContent(
    `For successfully completing "${params.courseName || "HR Mastery Course"}"`,
    height - 322,
    12.5,
    fontBold,
    darkText
  );
  centerContent(
    `Presented by ${(params.companyName || "HR Learning Hub").toUpperCase()} in recognition of dedication and excellence.`,
    height - 344,
    10.5,
    fontRegular,
    mutedText
  );

  // Bottom-left Signature & Bottom-right Date
  const sigCenterX = contentCenterX - 135;
  page.drawSvgPath(
    "M 0 18 C 10 2 22 0 18 14 C 14 24 28 20 36 10 C 42 4 48 14 56 11 C 64 8 72 14 84 8",
    {
      x: sigCenterX - 42,
      y: 128,
      borderColor: navy,
      borderWidth: 1.3,
    }
  );
  page.drawLine({
    start: { x: sigCenterX - 65, y: 102 },
    end: { x: sigCenterX + 65, y: 102 },
    thickness: 1,
    color: darkText,
  });
  const sigLabel = "Director of HR Academy";
  const sigLabelW = fontRegular.widthOfTextAtSize(sigLabel, 10);
  page.drawText(sigLabel, {
    x: sigCenterX - sigLabelW / 2,
    y: 86,
    size: 10,
    font: fontRegular,
    color: mutedText,
  });

  const dateCenterX = contentCenterX + 135;
  const dateStr = params.completionDate || "2026-12-24";
  const dateValW = fontRegular.widthOfTextAtSize(dateStr, 10.5);
  page.drawText(dateStr, {
    x: dateCenterX - dateValW / 2,
    y: 110,
    size: 10.5,
    font: fontRegular,
    color: darkText,
  });
  page.drawLine({
    start: { x: dateCenterX - 65, y: 102 },
    end: { x: dateCenterX + 65, y: 102 },
    thickness: 1,
    color: darkText,
  });
  const dateLabel = "Date";
  const dateLabelW = fontRegular.widthOfTextAtSize(dateLabel, 10);
  page.drawText(dateLabel, {
    x: dateCenterX - dateLabelW / 2,
    y: 86,
    size: 10,
    font: fontRegular,
    color: mutedText,
  });

  onPreview?.(drawing.svg());
  return pdfDoc.save();
}
