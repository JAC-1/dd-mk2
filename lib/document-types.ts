export interface DocumentTypeConfig {
  taskLabel: string;          // e.g., "Family_Photos"
  title: string;              // Display title in English/Japanese
  description: string[];      // Array of Japanese description lines
  hasTemplate: boolean;       // Whether there's a downloadable template
  templatePath?: string;      // Path to template file
  allowedFormats: string[];   // e.g., ['pdf', 'jpg', 'png']
  maxFileSize: number;        // in bytes per file
  maxFiles?: number;          // For multi-file uploads
  minFiles?: number;          // Minimum files required
  required: boolean;         // Is this document mandatory?
  uploadType: 'single' | 'multiple';
}

export const documentTypes: DocumentTypeConfig[] = [
  {
    taskLabel: 'Family_Photos',
    title: 'Family Photos',
    description: [
      '最低3枚、ご自身の家族写真をアップロードしてください。',
      'これらの写真はホームステイ先のご家族とのマッチングに使用され、ご自身がどのような人物であるかを紹介するためのものです。'
    ],
    hasTemplate: false,
    allowedFormats: ['jpg', 'jpeg', 'png', 'heic'],
    maxFileSize: 5 * 1024 * 1024, // 5MB per file
    minFiles: 3,
    maxFiles: 5,
    required: true,
    uploadType: 'multiple'
  },
  {
    taskLabel: 'Personal_Information_Waiver',
    title: 'Personal Information Waiver',
    description: [
      'この同意書は海外渡航時にあなたの個人情報の一部をPaliserが利用することを許可するものです。',
      '保護者の署名が必要な点に注意ください。'
    ],
    hasTemplate: true,
    templatePath: '/templates/personal-information-waiver.pdf',
    allowedFormats: ['pdf'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    required: true,
    uploadType: 'single'
  },
  {
    taskLabel: 'Study_Abroad_Application',
    title: 'Study Abroad Application',
    description: [
      'ご自身で留学申請書をアップロードしてください。'
    ],
    hasTemplate: false,
    allowedFormats: ['pdf', 'doc', 'docx'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    required: true,
    uploadType: 'single'
  },
  {
    taskLabel: 'Study_Abroad_Agreement',
    title: 'Study Abroad Agreement',
    description: [
      'このドキュメントはパリサー学区のものです。',
      '留学中に従うべき情報とルールが書類に記載されています。',
      '保護者の署名が必要な点に注意ください。'
    ],
    hasTemplate: true,
    templatePath: '/templates/study-abroad-agreement.pdf',
    allowedFormats: ['pdf'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    required: true,
    uploadType: 'single'
  },
  {
    taskLabel: 'Why_Study_In_Canada',
    title: 'Why Study In Canada',
    description: [
      'カナダで勉強したい理由について説明してください。',
      '授業でテンプレートを配布するので参考にして書いてください。'
    ],
    hasTemplate: true,
    templatePath: '/templates/why-study-in-canada.pdf',
    allowedFormats: ['pdf', 'doc', 'docx'],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    required: true,
    uploadType: 'single'
  }
];

export function getDocumentTypeByTaskLabel(taskLabel: string): DocumentTypeConfig | undefined {
  return documentTypes.find(doc => doc.taskLabel === taskLabel);
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function isFileValid(file: File, config: DocumentTypeConfig): { valid: boolean; error?: string } {
  // Check file extension
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  if (!fileExtension || !config.allowedFormats.includes(fileExtension)) {
    return {
      valid: false,
      error: `File format not supported. Allowed formats: ${config.allowedFormats.join(', ')}`
    };
  }

  // Check file size
  if (file.size > config.maxFileSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${formatFileSize(config.maxFileSize)}`
    };
  }

  return { valid: true };
}
