import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { CERTIFICATE_CONFIG } from '../config/certificateConfig';
import { buildCertificatePdfFileName } from './testEngine';

export interface CertificateRenderData {
  certId: string;
  courseId: string;
  courseTitle: string;
  fullName: string;
  issuedAt: string;
  averageScore?: number | null;
  grade?: string | null;
  subline?: string;
  badgeLabel?: string;
  qrCaption?: string;
  isClientIssued?: boolean;
}

async function loadLogoAsDataUrl(src: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 128;
        canvas.height = img.naturalHeight || 128;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function formatDisplayDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

/**
 * Generates and downloads a full-size Landscape A4 (297mm x 210mm) PDF certificate
 * directly with jsPDF + qrcode so it stays crisp and independent of viewport size.
 */
export async function downloadCertificatePdf(
  cert: CertificateRenderData,
  verifyUrl: string
): Promise<string> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const W = 297;
  const H = 210;

  // Deep Obsidian Background
  doc.setFillColor(14, 15, 19); // #0e0f13
  doc.rect(0, 0, W, H, 'F');

  // Subtle Inner Surface Panel
  doc.setFillColor(20, 22, 30); // #14161e
  doc.roundedRect(10, 10, W - 20, H - 20, 3, 3, 'F');

  // Outer Crimson Accent Border + Inner Fine Slate Frame
  doc.setDrawColor(234, 29, 36); // #ea1d24
  doc.setLineWidth(0.9);
  doc.roundedRect(10, 10, W - 20, H - 20, 3, 3, 'S');

  doc.setDrawColor(56, 62, 82);
  doc.setLineWidth(0.35);
  doc.roundedRect(13.5, 13.5, W - 27, H - 27, 2, 2, 'S');

  // Top-left Crimson Ribbon Accent Bar
  doc.setFillColor(234, 29, 36);
  doc.rect(13.5, 13.5, W - 27, 2.2, 'F');

  // Corner geometric marks
  doc.setFillColor(234, 29, 36);
  doc.circle(18.5, 21, 1.1, 'F');
  doc.circle(W - 18.5, 21, 1.1, 'F');

  // Brand Header (Logo + Organization Name)
  const logoDataUrl = await loadLogoAsDataUrl('/assets/aistudio/logo_f53aa2a1.png');
  const headerY = 25;
  if (logoDataUrl) {
    doc.addImage(logoDataUrl, 'PNG', 22, headerY, 13, 13);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(234, 29, 36);
  doc.text('XENOSIS', logoDataUrl ? 38 : 22, headerY + 5.5);
  const xenWidth = doc.getTextWidth('XENOSIS ');
  doc.setTextColor(255, 255, 255);
  doc.text('IT SOLUTIONS', (logoDataUrl ? 38 : 22) + xenWidth, headerY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(156, 163, 175);
  doc.text(CERTIFICATE_CONFIG.organizationTagline, logoDataUrl ? 38 : 22, headerY + 10.5);

  // Top-right Official Verification Pill Box
  doc.setFillColor(26, 29, 39);
  doc.setDrawColor(46, 52, 70);
  doc.setLineWidth(0.3);
  doc.roundedRect(W - 82, headerY + 1, 60, 11, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(52, 211, 153); // emerald-400
  doc.text(cert.badgeLabel || 'VERIFIED CREDENTIAL', W - 52, headerY + 5.5, { align: 'center' });
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(229, 231, 235);
  doc.text(cert.certId, W - 52, headerY + 10, { align: 'center' });

  // Main Certificate Title
  const centerX = W / 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  doc.text(CERTIFICATE_CONFIG.certificateTitle.toUpperCase(), centerX, 61, { align: 'center' });

  // Subtle decorative divider under title
  doc.setDrawColor(234, 29, 36);
  doc.setLineWidth(0.8);
  doc.line(centerX - 24, 65.5, centerX + 24, 65.5);

  // Intro line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(185, 192, 206);
  doc.text(CERTIFICATE_CONFIG.introLine, centerX, 78, { align: 'center' });

  // Learner Full Name (large)
  const displayName = cert.fullName.trim() || 'Certified Learner';
  doc.setFont('helvetica', 'bold');
  const nameFontSize = displayName.length > 28 ? 24 : 30;
  doc.setFontSize(nameFontSize);
  doc.setTextColor(255, 255, 255);
  doc.text(displayName, centerX, 94, { align: 'center' });

  // Subtle underline beneath learner name
  const nameLineHalf = Math.min(92, Math.max(48, doc.getTextWidth(displayName) / 2 + 10));
  doc.setDrawColor(65, 72, 92);
  doc.setLineWidth(0.35);
  doc.line(centerX - nameLineHalf, 98, centerX + nameLineHalf, 98);

  // Completion Statement + Course Title
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(185, 192, 206);
  doc.text(CERTIFICATE_CONFIG.completionPhrasePrefix, centerX, 110, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(234, 29, 36);
  doc.text(cert.courseTitle, centerX, 121, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(156, 163, 175);
  const subline =
    cert.subline ||
    (typeof cert.averageScore === 'number'
      ? `Having completed all self-paced learning modules and passed all assessments with an average score of ${cert.averageScore}%${cert.grade ? ` (${cert.grade})` : ''}.`
      : 'Having completed all self-paced learning modules and passed all required assessments.');
  doc.text(subline, centerX, 130, { align: 'center', maxWidth: 210 });

  // Bottom Metadata, Signatory & QR Block
  const footerTopY = 152;
  doc.setDrawColor(40, 45, 60);
  doc.setLineWidth(0.3);
  doc.line(22, footerTopY - 6, W - 22, footerTopY - 6);

  // Left Column: Issue Date & Certificate ID
  const leftX = 24;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(156, 163, 175);
  doc.text('DATE OF ISSUE', leftX, footerTopY + 3);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(formatDisplayDate(cert.issuedAt), leftX, footerTopY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(156, 163, 175);
  doc.text('CERTIFICATE ID', leftX, footerTopY + 19);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(243, 244, 246);
  doc.text(cert.certId, leftX, footerTopY + 25);

  // Center Column: Signatory Block
  doc.setDrawColor(100, 108, 130);
  doc.setLineWidth(0.4);
  doc.line(centerX - 34, footerTopY + 14, centerX + 34, footerTopY + 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(CERTIFICATE_CONFIG.signatoryName, centerX, footerTopY + 20, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(156, 163, 175);
  doc.text(CERTIFICATE_CONFIG.signatoryTitle, centerX, footerTopY + 25.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(234, 29, 36);
  doc.text(CERTIFICATE_CONFIG.signatoryNote.toUpperCase(), centerX, footerTopY + 30.5, {
    align: 'center',
  });

  // Right Column: QR Code linking to /verify/:certId
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 256,
    color: {
      dark: '#0e0f13',
      light: '#ffffff',
    },
  });

  const qrSize = 27;
  const qrX = W - 24 - qrSize;
  const qrY = footerTopY - 1;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(qrX - 1.5, qrY - 1.5, qrSize + 3, qrSize + 3, 1.5, 1.5, 'F');
  doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(156, 163, 175);
  doc.text(cert.qrCaption || 'Scan to verify', qrX + qrSize / 2, qrY + qrSize + 5.5, {
    align: 'center',
  });

  const filePrefix = cert.courseId === 'free-python-certification'
    ? 'Xenosis-Python-Certificate'
    : 'Xenosis-AI-Certificate';
  const fileName = buildCertificatePdfFileName(displayName, filePrefix);
  doc.save(fileName);
  return fileName;
}
