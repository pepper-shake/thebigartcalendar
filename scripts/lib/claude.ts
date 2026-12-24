import type Anthropic from '@anthropic-ai/sdk';

/** The model that reads event pages and posters. ig-radar (run by hand) is still on Haiku 4.5. */
export const READER_MODEL = 'claude-haiku-5-5';

/** The text of a reply. Haiku 5.5 may think first, so the text isn't always the
 *  first block. Throws when there is no complete answer, so a cut-off or
 *  declined reply counts as a failed source instead of "no events". */
export function replyText(msg: Pick<Anthropic.Message, 'content' | 'stop_reason'>): string {
  if (msg.stop_reason === 'refusal') throw new Error('Claude declined to read this page');
  if (msg.stop_reason === 'max_tokens') throw new Error('Claude reply was cut off (max_tokens)');
  return msg.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim();
}
