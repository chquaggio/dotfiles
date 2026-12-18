import { expect, test } from 'claude-code/testing'

const USAGE = {
  input_tokens: 1,
  output_tokens: 1,
  cache_read_input_tokens: 0,
  cache_creation_input_tokens: 0,
}

test('an ask rule keeps its verdict and the explanation goes to the transcript', async ($, on) => {
  const prompts: string[] = []
  const lines: string[] = []
  const core = { decision: 'ask', rule: 'Bash(rm -rf *)', reason: 'core reason' } as const
  on('tool.check', () => core)
  on('session.cwd', () => ({ value: '/repo' }))
  on('model.complete', (_, request) => {
    prompts.push(request.prompt)
    return { value: { isAnswered: true, text: ' IRREVERSIBLE: deletes /repo/build.\n', usage: USAGE } }
  })
  on('ui.log', (_, e, next) => {
    lines.push(e.text)
    return next(e)
  })

  const decided = await $.tool.check({ tool: 'Bash', input: { command: 'rm -rf build' } })

  expect(decided).toEqual(core)
  expect(lines).toEqual(['IRREVERSIBLE: deletes /repo/build.\n\nAsk rule: Bash(rm -rf *)'])
  expect(prompts).toEqual(['Working directory: /repo\n\n<command>\nrm -rf build\n</command>'])
})

test('a failed model call says so in the transcript', async ($, on) => {
  const lines: string[] = []
  on('tool.check', () => ({ decision: 'ask', rule: 'Bash(git push*)' }))
  on('session.cwd', () => ({ value: '/repo' }))
  on('model.complete', () => ({ value: { isAnswered: false, reason: 'empty-reply', usage: USAGE } }))
  on('ui.log', (_, e, next) => {
    lines.push(e.text)
    return next(e)
  })

  const decided = await $.tool.check({ tool: 'Bash', input: { command: 'git push' } })

  expect(decided).toEqual({ decision: 'ask', rule: 'Bash(git push*)' })
  expect(lines).toEqual(['(no explanation: empty-reply)\n\nAsk rule: Bash(git push*)'])
})

test('a call no rule sends to the dialog stays unexplained', async ($, on) => {
  const cores = [
    { decision: 'allow' },
    { decision: 'deny', rule: 'Bash(git reset --hard*)' },
    { decision: 'ask' },
  ] as const
  let core: (typeof cores)[number] = cores[0]
  let modelCalls = 0
  on('tool.check', () => core)
  on('model.complete', () => {
    modelCalls += 1
    return { value: { isAnswered: true, text: 'x', usage: USAGE } }
  })

  for (core of cores) {
    expect(await $.tool.check({ tool: 'Bash', input: { command: 'ls' } })).toEqual(core)
  }
  expect(modelCalls).toBe(0)
})
