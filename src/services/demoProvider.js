// Local illustrative replies only. No network request or API credential.
export async function askDemo(question, { signal } = {}) {
  const prompt = question.trim()
  if (!prompt) throw new Error('Enter a question first.')
  if (signal?.aborted) throw new DOMException('Request cancelled', 'AbortError')
  await new Promise((resolve, reject) => {
    function abort() {
      clearTimeout(timer)
      reject(new DOMException('Request cancelled', 'AbortError'))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort)
      resolve()
    }, 350)
    signal?.addEventListener('abort', abort, { once: true })
  })
  if (/\b(code|react|javascript|python)\b/i.test(prompt)) {
    return 'Demo response — coding: Start with a small reproducible example. Define the inputs and expected output, then implement and test one step at a time. This is a predefined illustration, not generated code.'
  }
  if (/\b(learn|explain|study)\b/i.test(prompt)) {
    return 'Demo response — learning: Identify the core concept, describe it in your own words, and check your understanding with a worked example. This is a predefined illustration.'
  }
  return 'Demo response: Clarify your objective, gather the relevant information, and break the task into manageable steps. Cognivora AI is running locally in demonstration mode, so this reply is predefined rather than model-generated.'
}
