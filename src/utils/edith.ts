import { EdithMode } from '../types';

export function isHeyGreeting(message: string): boolean {
  if (!message) return false;
  const normalized = message.trim().toLowerCase();
  return /^(hey|hey edith|hi|hello|hey there|yo|namaste)[!.,?]?$/i.test(normalized);
}

export function isPortraitRequest(message: string): boolean {
  if (!message) return false;
  const normalized = message.trim().toLowerCase();
  return /show.*(portrait|face|picture|photo)|who are you|look like/i.test(normalized);
}

export function shouldDisplayPortrait(message: string, isNewConversation = false): boolean {
  if (isNewConversation) return true;
  return isHeyGreeting(message) || isPortraitRequest(message);
}

export function resolveEdithMode(message: string, fallbackMode: EdithMode = 'free_time'): EdithMode {
  if (!message) return fallbackMode;
  const normalized = message.trim().toLowerCase();
  if (isHeyGreeting(normalized)) return 'free_time';
  if (/urgent|emergency|help quick|crisis|panic/i.test(normalized)) return 'urgent';
  if (/math|trigonometry|determinant|matrix|calculus|nda|gat|physics|exam|pyq|syllabus|study|formula|solve|doubt/i.test(normalized)) {
    return 'study_mode';
  }
  return fallbackMode;
}
