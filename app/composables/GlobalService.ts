import CustomStore from "devextreme/data/custom_store";
import notify from "devextreme/ui/notify";
import { alert } from "devextreme/ui/dialog";
import { ref, onBeforeMount, nextTick, watch, h, render } from "vue";
import { ThongBao, TypeToast } from "~/components/enums/ThongBao";
import "devextreme/bundles/dx.all";
export async function login(url: string, formdata: object) {
  const config = useRuntimeConfig();
  const apiUrl = config.public.apiBase;
  try {
    const response = await $fetch(apiUrl + url, {
      method: "POST",
      body: formdata,
    });
    return { Data: structuredClone(response) };
  } catch (error) {
    console.error("Login error:", error);
    return { Data: null, Error: error };
  }
}
export async function GetData(url: string, params: object | null = null) {
  const { showToast } = useToast();
  const routers = useRouter();
  const router = useRoute().fullPath;
  Object.assign(params ?? {}, { url: router.replace(/^\/+/, "") });
  const config = useRuntimeConfig();
  const token = useCookie("token");
  const user = useCookie("user");
  const apiUrl = config.public.apiBase;
  try {
    const response = await $fetch<RequestResult>(apiUrl + url, {
      method: "GET",
      headers: {
        Authorization: token.value ? `Bearer ${token.value}` : "",
        "Content-Type": "application/json",
      },
      query: params || {}, // truyền params nếu có
    });
    return response;
  } catch (error: any) {
    if (error?.status === 401) {
      token.value = null;
      user.value = null;
      routers.push("/dangnhap"); // navigateTo("/dangnhap");
      showToast("Token đã hết hạn, vui lòng đăng nhập lại", "error");
      return;
    }
    throw error;
  }
}
export async function PostData(url: string, data: object | null) {
  const { showToast } = useToast();
  const config = useRuntimeConfig();
  const routers = useRouter();
  const token = useCookie("token");
  const user = useCookie("user");
  const apiUrl = config.public.apiBase;
  try {
    const response = await $fetch(apiUrl + url, {
      method: "POST",
      body: data,
      headers: {
        Authorization: token.value ? `Bearer ${token.value}` : "",
        "Content-Type": "application/json",
      },
      responseType: "json",
    });
    return response;
  } catch (error: any) {
    if (error?.status === 401) {
      token.value = null;
      user.value = null;
      routers.push("/dangnhap"); // navigateTo("/dangnhap");
      showToast("Token đã hết hạn, vui lòng đăng nhập lại", "error");
      return;
    }
    throw error;
  }
}
export async function PutData(
  url: string,
  id: string | number,
  data: Record<string, any> = {},
  encode: boolean = true
) {
  const { showToast } = useToast();
  const routers = useRouter();
  const config = useRuntimeConfig();
  const token = useCookie("token");
  const user = useCookie("user");
  const apiUrl = config.public.apiBase;
  const router = useRoute().fullPath;
  Object.assign(data ?? {}, { url: router.replace(/^\/+/, "") });
  const fullUrl = `${apiUrl}${url}/${encode ? encodeURIComponent(id) : id}`;
  console.log(encodeURIComponent(id));
  try {
    const response = await $fetch(fullUrl, {
      method: "PUT",
      body: data,
      headers: {
        Authorization: token.value ? `Bearer ${token.value}` : "",
      },
    });
    return response;
  } catch (error: any) {
    if (error?.status === 401) {
      token.value = null;
      user.value = null;
      routers.push("/dangnhap"); // navigateTo("/dangnhap");
      showToast("Token đã hết hạn, vui lòng đăng nhập lại", "error");
      return;
    }
    throw error;
  }
}
export async function deleteData(url: string, id: any, ex: string) {
  const config = useRuntimeConfig();
  const token = useCookie("token");
  const apiUrl = config.public.apiBase;
  let params = {};
  const router = useRoute().fullPath;
  Object.assign(params ?? {}, { url: router.replace(/^\/+/, "") });
  try {
    const response = await $fetch(
      apiUrl + url + "/" + encodeURIComponent(id) + ex,
      {
        method: "DELETE",
        body: params,
        headers: {
          Authorization: token.value ? `Bearer ${token.value}` : "",
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Lỗi khi xóa dữ liệu:", error);
    throw error;
  }
}
export function useToast() {
  function showToast(
    message: string,
    type: string = "info",
    time: number = 3500,
    position: "top right" | "top center" = "top right",
    direction: "up-push" | "down-push" = "up-push",
    width: number = 250
  ) {
    notify(
      {
        message,
        height: 50,
        width: width,
        type,
        displayTime: time,
        animation: {
          show: { type: "fade", duration: 400, from: 0, to: 1 },
          hide: { type: "fade", duration: 40, to: 0 },
        },
      },
      { position, direction }
    );
  }
  return { showToast };
}
export function showAlert(mess: any, Title: any) {
  const defaultTitle = "Thông báo";
  alert(mess, Title || defaultTitle);
}
//dataSoure
interface LoadOptions {
  fields: string;
  keys: string;
  defaultSort: string;
  sort?: string;
  filter?: string;
  skip: number;
  take: number;
  dataField: string;
  searchOperation?: string;
  searchValue?: string;
  requireTotalCount: boolean;
}
interface LoadOptionsP {
  fields: string;
  keys: string;
  defaultSort: string;
  requireTotalCount: boolean;
}
interface RequestResult {
  Data: ResultData | any;
}
interface ApiResponse<T = any> {
  status: number;
  data?: {
    Msg?: string;
    State?: number;
    [key: string]: any;
  };
}
interface ResultData {
  items: any;
  totalCount: number;
}
export async function OnLoad(
  loadOptions: any,
  url: string,
  fields: any,
  keys: any,
  defaultSort: any,
  exParamerter: any
) {
  let parameters = {
    fields: JSON.stringify(fields),
    keys: JSON.stringify(keys),
    defaultSort: JSON.stringify(defaultSort),
    sort: loadOptions.sort ? JSON.stringify(loadOptions.sort) : [],
    filter: loadOptions.filter ? JSON.stringify(loadOptions.filter) : [],
    skip: loadOptions.skip,
    take: loadOptions.take,
    dataField: loadOptions.dataField,
    searchOperation: loadOptions.searchOperation
      ? loadOptions.searchOperation
      : null,
    searchValue: loadOptions.searchValue ? loadOptions.searchValue : null,
    requireTotalCount: loadOptions.requireTotalCount || true,
  } as LoadOptions;
  Object.assign(parameters, exParamerter || {});
  const result = await GetData(url, parameters);
  return result
    ? {
        data: result["Data"]["items"],
        totalCount: result["Data"]["totalCount"],
      }
    : result;
}
export async function OnLoadP(
  loadOptions: any,
  url: string,
  fields: any,
  keys: any,
  defaultSort: any,
  exParamerter: any
) {
  var parameters = {
    fields: JSON.stringify(fields),
    keys: JSON.stringify(keys),
    defaultSort: JSON.stringify(defaultSort),
    requireTotalCount: false,
  } as LoadOptionsP;
  Object.assign(parameters, exParamerter || {});
  const result: RequestResult | undefined = await GetData(url, parameters);
  return result ? result["Data"]["items"] : result;
}
export function DataSource(u: any, k: any, f: any, s: any, exOps = {}) {
  //url, key, field, sort, ex ops
  let op = {
    ul: "/List",
    ulo: function () {
      return null;
    },
    bl: function () {},
    al: function (response: any) {},
    uu: "",
    uuo: function () {
      return null;
    },
    bu: function (key: any, values: any) {},
    au: function (response: any) {},
    ui: "/Create",
    uio: function () {
      return null;
    },
    bi: function (values: any) {},
    ai: function (response: any) {},
    ca: true,
    bk: undefined,
    err: function (error: any) {},
  };
  op = Object.assign(op, exOps);
  const data = { items: [], data: {} };
  data.data = new CustomStore({
    key: k.length == 1 ? k[0] : k,
    async load(loadOptions) {
      op.bl();
      let result = await OnLoad(loadOptions, u + op.ul, f, k, s, op.ulo());
      if (result) data.items = result["data"];
      else throw "Lỗi tải dữ liệu";
      op.al(result);
      return result;
    },
    async update(key, values) {
      var key_url = key;
      if (typeof key === "object") {
        key_url = "";
        Object.keys(key).map(function (oKey) {
          key_url += (key_url != "" ? "/" : "") + encodeURIComponent(key[oKey]);
        });
      } else {
        key_url = encodeURIComponent(key_url);
      }
      op.bu(key, values);

      let result: any = await PutData(u + op.uu, key_url, values, false);
      return result;
    },
    async insert(values) {
      op.bi(values);
      let result: any = await PostData(u + op.ui, values);
      // if (result.status == 200) {
      op.ai(result);
      return result;
      // }
    },
    byKey: op.bk,
    cacheRawData: op.ca,
    errorHandler: (error: any) => {
      op.err(error);
    },
  });
  return data;
}
export function DataSourceP(u: any, k: any, f: any, s: any, exOps = {}) {
  let op = {
    ulo: function () {
      return null;
    },
    bl: function () {},
    al: function (response: any) {},
    lm: "raw",
    ca: true,
    bk: undefined,
  };
  op = Object.assign(op, exOps);
  const data = { items: [], data: {} };
  data.data = new CustomStore({
    key: k.length == 1 ? k[0] : k,
    loadMode: "raw",
    async load(loadOptions) {
      op.bl();
      let result = await OnLoadP(loadOptions, u, f, k, s, op.ulo());
      if (result) data.items = result["data"];
      else throw "Lỗi tải dữ liệu";
      op.al(result);
      return result;
    },
    byKey: op.bk,
    cacheRawData: op.ca,
  });
  return data;
}
export async function checkAccess(url: any, params: object | null = null) {
  const router = useRoute().fullPath;
  params = Object.assign(params ?? {}, { url: router });
  const result: any = await GetData(url, params);
  const data = result.Data;
  if (data.View) {
    return data;
  } else {
    return navigateTo("/401");
  }
}

export function CheckEmpty(t: any) {
  return !(typeof t !== "undefined" && t != null && t !== "");
}
interface ToolbarButtonOptions {
  text: string;
  icon: string;
  type: "default" | "danger" | "success" | "normal";
  hint: string;
  onClick?: () => void;
}

export function useToolbarButton(toolbarItem: any) {
  function addToolbarButton({
    text,
    icon,
    type,
    hint,
    onClick,
  }: ToolbarButtonOptions) {
    toolbarItem.value.push({
      location: "after",
      widget: "dxButton",
      locateInMenu: "auto",
      options: {
        text,
        icon,
        type,
        hint,
        visible: true,
        onClick: onClick || (() => navigateTo("/")),
      },
    });
  }

  return { addToolbarButton };
}
export const useDomain = () => {
  const url = useRequestURL();
  const port =
    url.port && url.port !== "80" && url.port !== "443" ? `:${url.port}` : "";
  return `${url.protocol}//${url.hostname}${port}`;
};
export function logout(url = "/dangnhap") {
  const router = useRouter();
  const route = useRoute();
  const path = route.path;
  const token = useCookie("token");
  const user = useCookie("user");
  if (path !== "/hethong/dangnhap" && path !== "/hethong/dangxuat" && path !== "/404" && path !== "/401") {
    return;
  }
  // Xóa thông tin user
  user.value = null;
  token.value = null;
  // Điều hướng
  router.push(url);
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}
export const useGuid = () => {
  if (typeof window === "undefined") return "";
  if (!(window as any).DevExpress?.data)
    return crypto.randomUUID?.() || String(Date.now());
  return new (window as any).DevExpress.data.Guid().toString();
};
export function colSTT(fx = false) {
  var storeSTT: any = [];
  return {
    n: "STT",
    c: "STT",
    w: 50,
    as: false,
    af: false,
    fv: false,
    fx: fx,
    vi: 0,
    a: "center",
    ct: function (cellElement: any, cellInfo: any) {
      const nuxtApp = useNuxtApp();
      render(null, cellElement);
      var step = cellInfo.component.pageIndex() * cellInfo.component.pageSize();
      const app = h("span", cellInfo.row.dataIndex + 1 + step);
      app.appContext = nuxtApp.vueApp._context;
      render(app, cellElement);
    },
    ccc: function (rowData: any) {
      var stt = 1;
      if (storeSTT.indexOf(rowData.ID) < 0) {
        stt = storeSTT.length + 1;
        storeSTT.push(rowData.ID);
      } else {
        stt = storeSTT.indexOf(rowData.ID) + 1;
      }
      return stt;
    },
  };
}
