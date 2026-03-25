export interface JobProfile {
  id: string;
  title: string;
  experience: string;
  skills: string;
  description: string;
}

export interface CandidateResult {
  id: string;
  profileId: string;
  fileName: string;
  status: 'pending' | 'success' | 'error';
  name?: string;
  score?: number;
  strengths?: string[];
  summary?: string;
  errorMsg?: string;
}
