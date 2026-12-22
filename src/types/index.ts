export type TopicId = 'hoc-tap' | 'tinh-ban' | 'tinh-cam' | 'gia-dinh' | 'cong-viec' | 'cuoc-song' | 'phat-trien';

/** chua-xac-minh: không được gieo. doi-chieu-so: đã đối chiếu nhiều bản chép số. nguoi-dung-xac-minh: người dùng tự xác nhận. */
export type VerificationStatus = 'chua-xac-minh' | 'doi-chieu-so' | 'nguoi-dung-xac-minh';

export interface Topic { id: TopicId; name: string; description: string; icon: string; color: string }

export interface Fortune {
  id: string;
  code: string;
  title: string;
  categories: TopicId[];
  poem: string[];
  startLine: number | null;
  endLine: number | null;
  literaryContext: string;
  literaryMeaning: string;
  reflection: Partial<Record<TopicId, string>>;
  suggestion: string;
  source: string;
  verificationStatus: VerificationStatus;
}

export interface FortuneResult {
  fortuneId: string;
  code: string;
  title: string;
  topicId: TopicId;
  poem: string[];
  startLine: number | null;
  endLine: number | null;
  context: string;
  meaning: string;
  message: string;
  suggestion: string;
  source: string;
  verificationStatus: VerificationStatus;
  drawnAt: string;
}

export interface HistoryEntry { id: string; savedAt: string; question?: string; result: FortuneResult }
