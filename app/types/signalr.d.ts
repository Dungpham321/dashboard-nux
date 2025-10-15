import type { HubConnection } from "@microsoft/signalr"

interface SignalRService {
  connection: HubConnection
  send: (action: string, data?: any) => Promise<void>
  sendNone: (action: string, data?: any) => Promise<void>
  onMessage: (action: string, callback: (msg: any) => void) => void
  signalrConnect: Ref<boolean>
}

declare module "#app" {
  interface NuxtApp {
    $signalr: SignalRService
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $signalr: SignalRService
  }
}
