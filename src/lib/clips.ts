const clipFiles: Record<string, string> = {
  hello: 'hello',
  'i-need-help': 'help',
  'how-much': 'price',
  'pay-by-mpesa': 'mpesa',
  'please-write-it-down': 'write-it',
  'where-is-the-toilet': 'toilet',
  'i-am-waiting': 'waiting',
  'thank-you': 'thanks',
};

/** Path to the Kenyan Sign Language clip for a phrase id. */
export function clipSrc(phraseId: string): string {
  return `/signs/${clipFiles[phraseId] ?? phraseId}.mp4`;
}

