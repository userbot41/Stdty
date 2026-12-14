export type NoteBlockType =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'paragraph'
  | 'bullet-list'
  | 'numbered-list'
  | 'callout'
  | 'page-break';

export interface NoteBlock {
  id: string;
  type: NoteBlockType;
  text?: string;
  items?: string[];
  label?: string;
  page: number;
}

export interface TocItem {
  id: string;
  text: string;
  level: 1 | 2 | 3;
  page: number;
}

export interface ConvertedDocument {
  title: string;
  fileName: string;
  pageCount: number;
  wordCount: number;
  readingTimeMinutes: number;
  blocks: NoteBlock[];
  toc: TocItem[];
}
