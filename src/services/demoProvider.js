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
    return [
      'Demo response — coding: This is a predefined illustration, not generated code.',
      '',
      '### A small JavaScript example',
      'Start with **clear inputs** and a testable output.',
      '',
      '\x60\x60\x60javascript',
      'const greeting = "Hello, Cognivora!";',
      'console.log(greeting);',
      '\x60\x60\x60',
      '',
      '1. Define the input.',
      '2. Implement a small function.',
      '3. Test the result.',
      '',
      '| Step | Purpose |',
      '| --- | --- |',
      '| Design | Define expected output |',
      '| Test | Check the result |',
    ].join('\n')
  }
  if (/\b(learn|explain|study)\b/i.test(prompt)) {
    return 'Demo response — learning: This is a predefined illustration.\n\n- Identify the **core concept**.\n- Describe it in your own words.\n- Check understanding with a worked example.'
  }
  return 'Demo response: Clarify your objective, gather the relevant information, and break the task into manageable steps. Cognivora AI is running locally in demonstration mode, so this reply is predefined rather than model-generated.'
}
