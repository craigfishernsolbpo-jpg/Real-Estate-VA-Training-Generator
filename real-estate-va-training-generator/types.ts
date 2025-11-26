
export enum GenerationMode {
  Fast = 'fast',
  Deep = 'deep',
  Search = 'search',
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ContentPart {
  text?: string;
  image?: string; // data URL
}

export interface TrainingSection {
  title: string;
  content: ContentPart[];
}
