import * as signalR from "@microsoft/signalr";
import {
  useDomain,
  logout,
  useToast,
  useGuid,
} from "~/composables/GlobalService";

interface IUser {
  ID: number;
  TEN_DANG_NHAP: string;
  EMAIL?: string;
}
let signalrInstance: any = null;
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const urlhub = config.public.urlhub;
  const sessionID = useState("sessionID", useGuid);
  const token = useCookie("token");
  const currentUser = useCookie<IUser | null>("user");
  const signalrConnect = useState("signalrConnect", () => false);
  const reconnectCount = useState("signalrReconnect", () => 0);
  const { showToast } = useToast();

  const protocol = window.location.protocol.replace(":", "");
  let url = `${protocol}:${urlhub}/chathub?sessionID=${
    sessionID.value
  }&domain=${useDomain()}`;

  const connection = new signalR.HubConnectionBuilder()
    .withUrl(url, {
      skipNegotiation: true,
      transport: signalR.HttpTransportType.WebSockets,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000])
    .configureLogging(signalR.LogLevel.Information)
    .build();
  let lastAlive = Date.now();
  let stuckCheck: NodeJS.Timeout | null = null;

  async function startConnection() {
    try {
      console.log("connecting...");
      await connection.start();
      console.log("SignalR connected");
      signalrConnect.value = true;
      reconnectCount.value = 0;
      lastAlive = Date.now();
      if (currentUser.value) {
        await send("UserLogin");
      }
      if (!stuckCheck) {
        stuckCheck = setInterval(async () => {
          const state = connection.state;
          if (
            (state === signalR.HubConnectionState.Connecting ||
              state === signalR.HubConnectionState.Reconnecting) &&
            Date.now() - lastAlive > 15000 &&
            token.value != null
          ) {
            await forceLogout(
              "Hệ thống đang bảo trì, vui lòng đăng nhập lại sau ít phút."
            );
          }
        }, 3000);
      }
    } catch (err: any) {
      signalrConnect.value = false;
      reconnectCount.value++;
      if (
        err?.statusCode === 401 ||
        err?.message?.includes("401") ||
        err?.message?.includes("Unauthorized")
      ) {
        await forceLogout(
          "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."
        );
        return;
      }
      if (currentUser.value && reconnectCount.value >= 2) {
        await forceLogout(
          "Hệ thống đang bảo trì, vui lòng đăng nhập lại sau ít phút."
        );
      } else {
        setTimeout(startConnection, 5000);
      }
    }
  }
  connection.onclose(async (error) => {
    signalrConnect.value = false;
    reconnectCount.value++;
    if (currentUser.value && reconnectCount.value >= 2) {
      await forceLogout(
        "Hệ thống đang được bảo trì, vui lòng đăng nhập lại sau ít phút."
      );
    } else {
      setTimeout(startConnection, 5000);
    }
  });
  connection.onreconnecting((err) => {
    signalrConnect.value = false;
  });
  connection.onreconnected(() => {
    signalrConnect.value = true;
    reconnectCount.value = 0;
    lastAlive = Date.now();
  });

  const send = async (action: string, data: any = null) => {
    if (!signalrConnect.value || !currentUser.value) return;
    try {
      if (data)
        await connection.invoke(
          action,
          currentUser.value.ID,
          sessionID.value,
          data
        );
      else
        await connection.invoke(action, currentUser.value.ID, sessionID.value);
    } catch (e: any) {
      if (e?.message?.includes("Unauthorized")) {
        await forceLogout(
          "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."
        );
      }
    }
  };

  const sendNone = async (action: string, data: any = null) => {
    if (!signalrConnect.value) return;
    try {
      if (data) await connection.invoke(action, sessionID.value, data);
      else await connection.invoke(action, sessionID.value);
    } catch (e) {
      console.error(`Failed to sendNone ${action}`, e);
    }
  };

  const onMessage = (action: string, callback: (msg: any) => void) => {
    connection.on(action, callback);
  };

  async function forceLogout(msg?: string) {
    if (msg) showToast(msg, "error", 10000, "top center", "up-push", 400);
    token.value = null;
    currentUser.value = null;
    await logout();
    navigateTo("/dangnhap");
  }
  startConnection();
  const api = {
    connection,
    send,
    sendNone,
    onMessage,
    signalrConnect,
  };

  nuxtApp.provide("signalr", api);
  signalrInstance = api;
});
export const getSignalR = () => signalrInstance;
