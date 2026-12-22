export interface ServiceItem {
  id: string;
  number: string;
  name: string;
  description: string;
}

export interface WebsiteSample {
  title: string;
  url: string;
  description: string;
  /** Be honest: 'Concept' for self-initiated designs, 'Client' for paid work. */
  kind: 'Concept' | 'Client' | 'Storefront';
  tags: string[];
  /** Optional screenshot of the site's hero. */
  image?: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  category: string;
  type: string;
  sites?: WebsiteSample[];
  work?: 'video' | 'thumbnail';
  col1Image1?: string;
  col1Image2?: string;
  col2Image?: string;
}
