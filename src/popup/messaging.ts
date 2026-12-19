import type { Command, CommandResponse } from '../shared/types'

export function send(command: Command): Promise<CommandResponse> {
  return chrome.runtime.sendMessage<Command, CommandResponse>(command)
}
