const entries = [
  ['coding-example', 'Coding', 'Build a small example', 'Write code for a small example and explain its inputs, outputs and tests.'],
  ['coding-debug', 'Coding', 'Debug a function', 'Explain how to debug a function using a minimal reproducible example.'],
  ['coding-review', 'Coding', 'Review code', 'Create a code review checklist covering correctness, readability and testing.'],
  ['learn-concept', 'Learning', 'Understand a concept', 'Explain a concept with an analogy, a worked example and a practice question.'],
  ['learn-study', 'Learning', 'Study plan', 'Create a study plan with short practice sessions and review checkpoints.'],
  ['learn-quiz', 'Learning', 'Practice quiz', 'Help me learn by outlining a quiz with questions and answer explanations.'],
  ['write-outline', 'Writing', 'Article outline', 'Create an article outline with a clear introduction, main points and conclusion.'],
  ['write-email', 'Writing', 'Professional email', 'Draft a concise professional email with a clear purpose and next step.'],
  ['write-edit', 'Writing', 'Improve a draft', 'Suggest a revision checklist for clarity, structure and tone.'],
  ['plan-project', 'Productivity', 'Project roadmap', 'Plan a project with milestones, dependencies and acceptance criteria.'],
  ['plan-week', 'Productivity', 'Weekly priorities', 'Organize weekly priorities into realistic tasks and review points.'],
  ['plan-meeting', 'Productivity', 'Meeting agenda', 'Prepare a meeting agenda with decisions, time limits and action items.'],
  ['idea-brainstorm', 'Creativity', 'Brainstorm ideas', 'Explore ideas using different approaches and compare their trade-offs.'],
  ['idea-story', 'Creativity', 'Story starter', 'Create a story outline with a setting, conflict and resolution.'],
  ['idea-design', 'Creativity', 'Design exploration', 'Suggest several design directions and criteria for choosing among them.'],
]
export const PROMPTS = Object.freeze(entries.map(([id, category, title, text]) => Object.freeze({ id, category, title, text })))
export const CATEGORIES = Object.freeze([...new Set(PROMPTS.map(prompt => prompt.category))])
export function filterPrompts(query = '', category = 'All', favorites = [], onlyFavorites = false) {
  const term = query.trim().toLowerCase()
  return PROMPTS.filter(prompt =>
    (category === 'All' || prompt.category === category) &&
    (!onlyFavorites || favorites.includes(prompt.id)) &&
    [prompt.title, prompt.text, prompt.category].some(value => value.toLowerCase().includes(term)))
}
