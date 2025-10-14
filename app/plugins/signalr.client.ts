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
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const urlhub = config.public.urlhub;
  const sessionID = useState("sessionID", useGuid);
  const token = useCookie("token");
  const currentUser = useCookie<IUser | null>("user");
  const signalrConnect = useState("signalrConnect", () => false);
  const reconnectCount = useState("signalrReconnect", () => 0);
  const protocol = window.location.protocol.replace(":", "");
  let url = protocol + ":" + urlhub + "/chathub?sessionID=" + sessionID.value;
  url += "&domain=" + useDomain();
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(url, {
      skipNegotiation: true,
      transport: signalR.HttpTransportType.WebSockets,
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

  async function startConnection() {
    try {
      await connection.start();
      signalrConnect.value = true;
      reconnectCount.value = 0;
      if (currentUser.value) {
        await send("UserLogin");
      }
    } catch (err) {
      console.error("SignalR connect failed:", err);
      signalrConnect.value = false;
      reconnectCount.value++;
      if (currentUser.value && reconnectCount.value >= 2) {
        const { showToast } = useToast();
        logout();
        showToast(
          "Hệ thống đang được bảo trì, vui lòng đăng nhập lại sau ít phút.",
          "error",
          10000
        );
      }
      setTimeout(startConnection, 5000);
    }
  }
  connection.onclose(async (error) => {
    console.warn("SignalR bị ngắt kết nối:", error);
    signalrConnect.value = false;
    reconnectCount.value++;
    if (currentUser.value && reconnectCount.value >= 2) {
      const { showToast } = useToast();
      logout();
      showToast(
        "Hệ thống đang được bảo trì, vui lòng đăng nhập lại sau ít phút.",
        "error",
        10000
      );
    } else {
      setTimeout(startConnection, 5000);
    }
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
    } catch (e) {
      console.error(`Failed to send ${action}`, e);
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
  startConnection();

  nuxtApp.provide("signalr", {
    connection,
    send,
    sendNone,
    onMessage,
    signalrConnect,
  });
});
