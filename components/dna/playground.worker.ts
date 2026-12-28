// Runs programs off the main thread. It has no network code and no access to the page.
import { describeFailure, PROTOCOL, runProgram } from '../../lib/dnalang/run'
import type { RunReply, RunRequest } from '../../lib/dnalang/run'

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<{ v: number; id: number; request: RunRequest }>) => void) | null
  postMessage: (reply: RunReply) => void
}

scope.onmessage = async ({ data }) => {
  if (data?.v !== PROTOCOL) return
  try {
    scope.postMessage({ v: PROTOCOL, id: data.id, ok: true, result: await runProgram(data.request) })
  } catch (error) {
    scope.postMessage({ v: PROTOCOL, id: data.id, ok: false, ...describeFailure(error) })
  }
}
