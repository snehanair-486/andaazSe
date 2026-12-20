/**
 * Stage labels displayed while Groq Chat Completions extracts a structured recipe
 * from the user's reviewed transcript.
 */
export const PROCESSING_STAGES = [
  {
    id: 'transcript',
    title: 'Preparing transcript',
    description: 'Packaging your reviewed family transcript and contributor context.',
  },
  {
    id: 'ingredients',
    title: 'Extracting mentioned ingredients',
    description: 'Identifying every ingredient without inventing unstated quantities.',
  },
  {
    id: 'instructions',
    title: 'Organizing cooking steps',
    description: 'Turning informal spoken narration into clear sequential instructions.',
  },
  {
    id: 'uncertainty',
    title: 'Flagging vague details',
    description: 'Noting "andaaz se" expressions and helpful clarification questions.',
  },
  {
    id: 'ready',
    title: 'Ready for your review',
    description: 'Presenting your structured recipe so you can edit before saving.',
  },
];
