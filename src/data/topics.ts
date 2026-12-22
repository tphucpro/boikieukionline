import type { Topic, TopicId } from '../types';

export const TOPICS: readonly Topic[] = [
  { id: 'hoc-tap', name: 'Học tập', description: 'Việc học, thi cử, rèn luyện.', icon: '📖', color: '#54786D' },
  { id: 'tinh-ban', name: 'Tình bạn', description: 'Bạn bè, tri âm, hiểu nhau.', icon: '🤝', color: '#8a6a2f' },
  { id: 'tinh-cam', name: 'Tình cảm', description: 'Rung động, nhớ mong, gắn bó.', icon: '🌸', color: '#a84a5f' },
  { id: 'gia-dinh', name: 'Gia đình', description: 'Cha mẹ, người thân, mái nhà.', icon: '🏮', color: '#8F3333' },
  { id: 'cong-viec', name: 'Công việc', description: 'Trách nhiệm, dự định, hợp tác.', icon: '🖌️', color: '#6b4f3a' },
  { id: 'cuoc-song', name: 'Cuộc sống', description: 'Những băn khoăn thường ngày.', icon: '🍃', color: '#4f6b3c' },
  { id: 'phat-trien', name: 'Phát triển bản thân', description: 'Hiểu mình và lớn lên.', icon: '🪷', color: '#6d4c7d' },
];

export const isTopicId = (v: unknown): v is TopicId => TOPICS.some((t) => t.id === v);
export const topicById = (id: unknown): Topic | undefined => TOPICS.find((t) => t.id === id);
