import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchManagerProducts } from "../../redux/slices/managerProductSlice";
import api from "../../util/axios";
import { cld } from "../../util/image";
import { formatVND } from "../../util/format";
import Notice from "@/components/manager/Notice";
import Pagination from "@/components/Panigation";
import "@fortawesome/fontawesome-free/css/all.min.css";

const LIMIT = 10;
const API_MAX_LIMIT = 50;
const NO_IMAGE = "https://placehold.co/120x120?text=No+Image";

const ORDER_STATUSES = [
  { value: "pending", label: "Đang xử lý" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang vận chuyển" },
  { value: "delivered", label: "Đã giao" },
  { value: "completed", label: "Giao hàng thành công" },
  { value: "cancelled", label: "Đã hủy" },
];

const DATE_RANGES = [
  { value: "today", label: "Hôm nay", days: 1 },
  { value: "3d", label: "3 ngày", days: 3 },
  { value: "7d", label: "7 ngày", days: 7 },
  { value: "30d", label: "30 ngày", days: 30 },
];

const SORTS = [
  { value: "newest", label: "Mới nhất" },
  { value: "name_asc", label: "Tên A đến Z" },
  { value: "name_desc", label: "Tên Z đến A" },
  { value: "price_asc", label: "Giá thấp đến cao" },
  { value: "price_desc", label: "Giá cao đến thấp" },
];

const getOrderStatus = (o) => String(o?.order_status || o?.status || "pending").trim().toLowerCase();
const getStatusLabel = (st) => ORDER_STATUSES.find((s) => s.value === String(st || "").trim().toLowerCase())?.label || st || "—";
const getOrderDateRaw = (o) => o?.order_date ?? o?.created_at ?? o?.createdAt ?? null;
const getOrderTotalRaw = (o) => o?.total_amount ?? o?.total ?? o?.grand_total ?? o?.final_amount ?? o?.amount ?? null;
const getCustomerName = (o) => String(o?.shoppers || o?.recipient_name || o?.user_name || "").trim();
const getPhone = (o) => o?.phone || o?.recipient_phone || "—";
const getEmail = (o) => o?.shoppping_email || o?.shopping_email || "—";

const formatOrderDate = (order) => {
  const raw = getOrderDateRaw(order);
  if (!raw) return "—";
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? String(raw) : d.toLocaleDateString("vi-VN");
};

const toValidDate = (raw) => {
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
};

const matchesDateRange = (order, rangeValue) => {
  if (!rangeValue) return true;
  const orderDate = toValidDate(getOrderDateRaw(order));
  if (!orderDate) return false;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (rangeValue === "today") {
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);
    return orderDate >= startOfToday && orderDate < endOfToday;
  }

  const cfg = DATE_RANGES.find((r) => r.value === rangeValue);
  if (!cfg) return true;
  const cutoff = new Date(startOfToday);
  cutoff.setDate(cutoff.getDate() - (cfg.days - 1));
  return orderDate >= cutoff;
};

const matchesFromToDate = (item, fromStr, toStr) => {
  if (!fromStr && !toStr) return true;
  const dt = toValidDate(getOrderDateRaw(item));
  if (!dt) return false;
  if (fromStr) {
    const start = toValidDate(`${fromStr}T00:00:00`);
    if (start && dt < start) return false;
  }
  if (toStr) {
    const end = toValidDate(`${toStr}T23:59:59.999`);
    if (end && dt > end) return false;
  }
  return true;
};

const sortOrdersList = (list, sortKey) => {
  const arr = [...list];
  const byName = (a, b) => getCustomerName(a).localeCompare(getCustomerName(b), "vi", { sensitivity: "base" });
  const byPrice = (a, b) => (Number(getOrderTotalRaw(a)) || 0) - (Number(getOrderTotalRaw(b)) || 0);
  const byTime = (a, b) => (toValidDate(getOrderDateRaw(b))?.getTime() || 0) - (toValidDate(getOrderDateRaw(a))?.getTime() || 0);

  if (sortKey === "name_asc") return arr.sort(byName);
  if (sortKey === "name_desc") return arr.sort((a, b) => byName(b, a));
  if (sortKey === "price_asc") return arr.sort(byPrice);
  if (sortKey === "price_desc") return arr.sort((a, b) => byPrice(b, a));
  return arr.sort(byTime);
};

const parseImageList = (rawImages) => {
  if (Array.isArray(rawImages)) return rawImages;
  if (typeof rawImages !== "string") return [];
  const trimmed = rawImages.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  }
  return [trimmed];
};

const getProductImage = (item, matchedProduct) => {
  const firstProductImg = parseImageList(matchedProduct?.images ?? matchedProduct?.product_images)[0];
  const raw =
    item?.image_url ||
    item?.image ||
    item?.thumbnail ||
    (typeof firstProductImg === "object" ? firstProductImg?.url || firstProductImg?.image_url || firstProductImg?.src : firstProductImg) ||
    matchedProduct?.image_url ||
    matchedProduct?.image ||
    matchedProduct?.thumbnail ||
    "";

  if (!raw || typeof raw !== "string") return NO_IMAGE;
  const clean = raw.trim();
  if (!clean || clean === "[" || clean === "]") return NO_IMAGE;
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  try {
    return cld(clean, "w_120,f_auto,q_auto") || clean;
  } catch {
    return clean;
  }
};

const extractVariantsList = (source) => {
  if (!source || typeof source !== "object") return [];
  for (const list of [source.variants, source.product_variants, source.data?.variants, source.data?.product_variants]) {
    if (Array.isArray(list)) return list;
  }
  return [];
};

const getMatchedVariant = (item, product) => {
  const variants = extractVariantsList(product);
  const itemVariantId = item?.variant_id ?? item?.product_variant_id ?? item?.variant?.id ?? null;
  if (itemVariantId != null && itemVariantId !== "") {
    const byId = variants.find((v) => String(v.id) === String(itemVariantId));
    if (byId) return byId;
  }

  const label = String(
    item?.variant_name || item?.variant_title || item?.option_name || item?.variant?.variant_name || item?.variant?.name || "",
  ).trim().toLowerCase();
  if (!label) return null;

  return variants.find((v) => {
    const vName = String(v.variant_name || v.name || v.title || v.label || "").toLowerCase();
    return vName && (vName.includes(label) || label.includes(vName));
  }) || null;
};

const getVariantLabel = (item, product) => {
  const matched = getMatchedVariant(item, product);
  return (
    item?.variant_name ||
    item?.variant_title ||
    item?.option_name ||
    item?.variant?.variant_name ||
    item?.variant?.name ||
    matched?.variant_name ||
    matched?.name ||
    matched?.title ||
    ""
  );
};

const matchesSearchKeyword = (order, rawKeyword) => {
  const kw = String(rawKeyword || "").trim().toLowerCase();
  if (!kw) return true;
  return [
    order?.id, order?.order_code, order?.shoppers, order?.recipient_name, order?.user_name,
    order?.phone, order?.recipient_phone, order?.shipping_address, order?.shoppping_email,
    order?.shopping_email, order?.shopping_notes,
  ].some((val) => String(val ?? "").toLowerCase().includes(kw));
};

const extractOrdersPayload = (resData) => {
  const root = resData ?? {};
  const payload = root?.data && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
  const list = [payload?.items, payload?.orders, payload?.rows, payload, root?.data].find(Array.isArray) || [];

  const totalRaw =
    payload?.total ?? payload?.totalItems ?? payload?.total_items ?? payload?.totalCount ??
    payload?.total_count ?? payload?.count ?? payload?.pagination?.total ??
    payload?.pagination?.totalItems ?? payload?.meta?.total ?? root?.total ??
    root?.pagination?.total ?? root?.meta?.total;

  const pagesRaw =
    payload?.totalPages ?? payload?.total_pages ?? payload?.lastPage ?? payload?.last_page ??
    payload?.pagination?.totalPages ?? payload?.pagination?.total_pages ??
    payload?.meta?.totalPages ?? payload?.meta?.total_pages ?? root?.totalPages ?? root?.total_pages;

  return {
    list,
    totalFromApi: totalRaw != null ? Number(totalRaw) || 0 : null,
    totalPagesFromApi: pagesRaw != null ? Number(pagesRaw) || 1 : null,
  };
};

const runWithFallback = async (attempts) => {
  let lastError = null;
  for (const run of attempts) {
    try {
      return await run();
    } catch (err) {
      lastError = err;
      const code = err?.response?.status;
      if (code && ![404, 405].includes(code)) break;
    }
  }
  throw lastError;
};

export default function ManagerOrders() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const query = params.toString();

  const productList = useSelector((s) => s.managerProducts.list);
  const catalogProducts = Array.isArray(productList?.items) ? productList.items : [];

  const [keyword, setKeyword] = useState(params.get("q") || "");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [modalStatusDraft, setModalStatusDraft] = useState("pending");
  const [orderPagination, setOrderPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [productDetailsMap, setProductDetailsMap] = useState({});

  const fetchProductVariantsForItems = async (items = []) => {
    const productIds = [...new Set(items.map((i) => i?.product_id).filter((id) => id != null && id !== ""))];
    const missingIds = productIds.filter((id) => !productDetailsMap[String(id)]);
    if (!missingIds.length) return;

    const results = await Promise.all(
      missingIds.map(async (id) => {
        try {
          const res = await api.get(`products/${id}`);
          const detail = res?.data?.data?.product || res?.data?.data || res?.data;
          let variants = extractVariantsList(detail);

          if (!variants.length) {
            for (const vUrl of [`products/${id}/variants`, `product-variants?product_id=${id}`]) {
              try {
                const vRes = await api.get(vUrl);
                const vPayload = vRes?.data?.data ?? vRes?.data;
                const vList = Array.isArray(vPayload?.items) ? vPayload.items : Array.isArray(vPayload) ? vPayload : [];
                if (vList.length) {
                  variants = vList;
                  break;
                }
              } catch { }
            }
          }
          return [String(id), detail && typeof detail === "object" ? { ...detail, variants } : { variants }];
        } catch {
          return [String(id), null];
        }
      }),
    );

    setProductDetailsMap((prev) => {
      const next = { ...prev };
      for (const [id, detail] of results) {
        if (detail && typeof detail === "object") next[id] = detail;
      }
      return next;
    });
  };

  const fetchOrders = async (signal) => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const p = Object.fromEntries(new URLSearchParams(query));
      const requestedPage = Math.max(1, Number(p.page) || 1);
      const activeKeyword = String(p.q || "").trim();
      const activeStatus = String(p.status || "").trim().toLowerCase();
      const activeRange = String(p.range || "").trim().toLowerCase();
      const fromDate = String(p.from || "").trim();
      const toDate = String(p.to || "").trim();
      const activeSort = String(p.sort || "newest").trim().toLowerCase();

      const hasAnyFilter =
        Boolean(activeKeyword) ||
        (Boolean(activeStatus) && activeStatus !== "all") ||
        Boolean(activeRange) ||
        Boolean(fromDate) ||
        Boolean(toDate);

      if (!hasAnyFilter) {
        const res = await api.get("orders", { params: { page: requestedPage, limit: LIMIT, sort: activeSort }, signal });
        const { list, totalFromApi, totalPagesFromApi } = extractOrdersPayload(res?.data);
        const sortedList = sortOrdersList(list, activeSort);
        const total = totalFromApi != null ? totalFromApi : sortedList.length;
        const totalPages = Math.max(1, totalPagesFromApi != null ? totalPagesFromApi : Math.ceil(total / LIMIT));

        setOrders(sortedList);
        setOrderPagination({ page: Math.min(requestedPage, totalPages), totalPages, total });
        return;
      }

      const firstRes = await api.get("orders", { params: { page: 1, limit: API_MAX_LIMIT, sort: activeSort }, signal });
      const firstParsed = extractOrdersPayload(firstRes?.data);
      let allOrders = [...firstParsed.list];
      const apiTotalPages = firstParsed.totalPagesFromApi ?? (firstParsed.totalFromApi != null ? Math.ceil(firstParsed.totalFromApi / API_MAX_LIMIT) : 1);

      for (let pageNum = 2; pageNum <= apiTotalPages; pageNum += 1) {
        if (signal?.aborted) return;
        const pageRes = await api.get("orders", { params: { page: pageNum, limit: API_MAX_LIMIT, sort: activeSort }, signal });
        const pageParsed = extractOrdersPayload(pageRes?.data);
        if (!pageParsed.list.length) break;
        allOrders = allOrders.concat(pageParsed.list);
      }

      const filteredList = allOrders.filter(
        (ord) =>
          (!activeKeyword || matchesSearchKeyword(ord, activeKeyword)) &&
          (!activeStatus || activeStatus === "all" || getOrderStatus(ord) === activeStatus) &&
          matchesDateRange(ord, activeRange) &&
          matchesFromToDate(ord, fromDate, toDate),
      );

      const sortedList = sortOrdersList(filteredList, activeSort);
      const total = sortedList.length;
      const totalPages = Math.max(1, Math.ceil(total / LIMIT));
      const safePage = Math.min(Math.max(1, requestedPage), totalPages);

      setOrders(sortedList.slice((safePage - 1) * LIMIT, safePage * LIMIT));
      setOrderPagination({ page: safePage, totalPages, total });
    } catch (error) {
      if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
        console.log(error);
        setOrdersError(error?.response?.data?.message || "Không thể tải danh sách đơn hàng");
      }
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (order, nextStatus) => {
    if (!order?.id || !nextStatus) return;
    const normalizedNext = String(nextStatus).toLowerCase();
    if (normalizedNext === getOrderStatus(order)) return;

    setUpdatingOrderId(order.id);
    setMsg({ type: "", text: "" });

    try {
      await runWithFallback([
        () => api.patch(`orders/${order.id}/status`, { status: normalizedNext }),
        () => api.patch(`orders/${order.id}/status`, { order_status: normalizedNext }),
        () => api.patch(`orders/${order.id}`, { status: normalizedNext }),
        () => api.patch(`orders/${order.id}`, { order_status: normalizedNext }),
        () => api.put(`orders/${order.id}/status`, { status: normalizedNext }),
        () => api.put(`orders/${order.id}`, { status: normalizedNext }),
      ]);
    } catch (err) {
      setUpdatingOrderId(null);
      console.log(err);
      setMsg({ type: "error", text: err?.response?.data?.message || "Không thể cập nhật trạng thái đơn hàng" });
      return;
    }

    setUpdatingOrderId(null);
    const patchStatus = (item) => ({ ...item, status: normalizedNext, order_status: normalizedNext });
    setOrders((prev) => prev.map((item) => (String(item.id) === String(order.id) ? patchStatus(item) : item)));
    setSelectedOrder((prev) => (prev && String(prev.id) === String(order.id) ? patchStatus(prev) : prev));
    setModalStatusDraft(normalizedNext);
    setMsg({ type: "success", text: `Đã cập nhật đơn ${order.order_code || `#${order.id}`} sang "${getStatusLabel(normalizedNext)}"` });
  };

  const openOrderDetail = async (order) => {
    if (!order?.id) return;
    setSelectedOrder(order);
    setModalStatusDraft(getOrderStatus(order));
    setShowOrderModal(true);

    let currentItems = order?.items || order?.order_items || order?.data?.items || [];
    for (const url of [`orders/${order.id}`, `orders/detail/${order.id}`, `orders/admin/${order.id}`]) {
      try {
        const detailRes = await api.get(url);
        const detailData = detailRes?.data?.data || detailRes?.data;
        if (detailData && typeof detailData === "object") {
          const apiItems = detailData.items || detailData.order_items || detailData.data?.items;
          if (Array.isArray(apiItems) && apiItems.length) currentItems = apiItems;
          setSelectedOrder((prev) => {
            const merged = {
              ...prev,
              ...(detailData.order && typeof detailData.order === "object" ? detailData.order : {}),
              ...detailData,
              items: currentItems,
            };
            setModalStatusDraft(getOrderStatus(merged));
            return merged;
          });
          break;
        }
      } catch (error) {
        if (error?.response?.status !== 404) {
          console.log(error);
          break;
        }
      }
    }

    if (Array.isArray(currentItems) && currentItems.length) {
      await fetchProductVariantsForItems(currentItems);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchOrders(controller.signal);
    return () => controller.abort();
  }, [query]);

  useEffect(() => {
    dispatch(fetchManagerProducts({ limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    setKeyword(new URLSearchParams(query).get("q") || "");
  }, [query]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v == null ? next.delete(k) : next.set(k, v)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    update({ q: keyword.trim() });
  };

  const handleClearSearch = () => {
    setKeyword("");
    update({ q: "" });
  };

  const hasFilter = [...params.keys()].some((k) => k !== "page");

  return (
    <div>
      <div className="mb-4 flex items-center">
        <h2 className="text-xl font-semibold">Quản lý đơn hàng</h2>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center">
          <div className="relative flex items-center">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã đơn, tên, SĐT, email..."
              className="w-64 rounded-l border py-2 pl-3 pr-8 outline-none focus:border-amber-900"
            />
            {keyword && (
              <button type="button" onClick={handleClearSearch} title="Xóa từ khóa" className="absolute right-2 text-stone-400 hover:text-stone-700">
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>
          <button type="submit" className="rounded-r bg-amber-900 px-4 py-2 text-white hover:bg-amber-800">
            Tìm
          </button>
        </form>

        <select
          value={params.get("status") || "all"}
          onChange={(e) => update({ status: e.target.value === "all" ? "" : e.target.value })}
          className="rounded border px-3 py-2"
        >
          <option value="all">Tất cả trạng thái</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st.value} value={st.value}>{st.label}</option>
          ))}
        </select>

        <select value={params.get("range") || ""} onChange={(e) => update({ range: e.target.value })} className="rounded border px-3 py-2">
          <option value="">Tất cả đơn hàng</option>
          {DATE_RANGES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-stone-500">Từ</span>
          <input type="date" value={params.get("from") || ""} onChange={(e) => update({ from: e.target.value })} className="rounded border bg-white px-2.5 py-1.5" />
          <span className="text-stone-500">đến</span>
          <input type="date" value={params.get("to") || ""} onChange={(e) => update({ to: e.target.value })} className="rounded border bg-white px-2.5 py-1.5" />
        </div>

        <select value={params.get("sort") || "newest"} onChange={(e) => update({ sort: e.target.value })} className="rounded border px-3 py-2">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {hasFilter && (
          <button onClick={() => setParams({})} className="text-sm text-amber-900 underline">
            Xóa bộ lọc
          </button>
        )}
        <span className="ml-auto text-sm text-stone-500">{orderPagination.total} đơn hàng</span>
      </div>

      <Notice type={msg.type}>{msg.text}</Notice>
      {ordersError && (
        <p className="mb-3 text-red-600">
          {ordersError} <button onClick={() => fetchOrders()} className="underline">Thử lại</button>
        </p>
      )}

      <div className={`overflow-x-auto rounded-lg border bg-white ${ordersLoading ? "opacity-60" : ""}`}>
        <table className="w-full text-sm">
          <thead className="bg-stone-100 text-left">
            <tr>
              <th className="p-3">Mã đơn</th>
              <th className="p-3">Người nhận</th>
              <th className="p-3">Số điện thoại</th>
              <th className="p-3">Địa chỉ</th>
              <th className="p-3">Email</th>
              <th className="p-3">Ghi chú</th>
              <th className="p-3">Ngày đặt</th>
              <th className="p-3">Tổng tiền</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && !ordersLoading && (
              <tr>
                <td colSpan="10" className="p-6 text-center text-stone-500">Không có đơn hàng</td>
              </tr>
            )}
            {orders.map((order) => {
              const totalVal = getOrderTotalRaw(order);
              const currentStatus = getOrderStatus(order);
              const isUpdating = String(updatingOrderId) === String(order.id);

              return (
                <tr key={order.id} className="border-t">
                  <td className="p-3 font-medium">{order.order_code || order.id}</td>
                  <td className="p-3">{getCustomerName(order) || "—"}</td>
                  <td className="p-3">{getPhone(order)}</td>
                  <td className="p-3">{order.shipping_address || "—"}</td>
                  <td className="p-3">{getEmail(order)}</td>
                  <td className="p-3">{order.shopping_notes || "—"}</td>
                  <td className="p-3 whitespace-nowrap">{formatOrderDate(order)}</td>
                  <td className="p-3">{totalVal == null ? "—" : formatVND(totalVal)}</td>
                  <td className="p-3">
                    <select
                      value={currentStatus}
                      disabled={isUpdating}
                      onChange={(e) => handleUpdateOrderStatus(order, e.target.value)}
                      aria-label={`Trạng thái đơn ${order.order_code || order.id}`}
                      className="rounded border bg-white px-2.5 py-1.5 text-sm outline-none focus:border-amber-900 disabled:opacity-60"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st.value} value={st.value}>{st.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderDetail(order)}
                      className="rounded border border-amber-900 px-2.5 py-1 text-amber-900 hover:bg-amber-900 hover:text-white"
                      title="Xem chi tiết"
                    >
                      <i className="fa-solid fa-eye"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination page={orderPagination.page} totalPages={orderPagination.totalPages} onChange={(n) => update({ page: n })} />

      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold">Chi tiết đơn hàng {selectedOrder.order_code || `#${selectedOrder.id}`}</h3>
              <button
                type="button"
                onClick={() => {
                  setShowOrderModal(false);
                  setSelectedOrder(null);
                }}
                className="rounded border px-3 py-1 text-sm"
              >
                Đóng
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p><b>Shoppers:</b> {getCustomerName(selectedOrder) || "—"}</p>
              <p><b>Số điện thoại:</b> {getPhone(selectedOrder)}</p>
              <p><b>Địa chỉ:</b> {selectedOrder.shipping_address || "—"}</p>
              <p><b>Email:</b> {getEmail(selectedOrder)}</p>
              <p><b>Ghi chú:</b> {selectedOrder.shopping_notes || "—"}</p>
              <p><b>Ngày đặt:</b> {formatOrderDate(selectedOrder)}</p>
              <p><b>Tổng tiền:</b> {getOrderTotalRaw(selectedOrder) == null ? "—" : formatVND(getOrderTotalRaw(selectedOrder))}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <b>Trạng thái đơn hàng:</b>
                <select value={modalStatusDraft} onChange={(e) => setModalStatusDraft(e.target.value)} className="rounded border px-2.5 py-1.5 text-sm">
                  {ORDER_STATUSES.map((st) => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={String(updatingOrderId) === String(selectedOrder.id) || modalStatusDraft === getOrderStatus(selectedOrder)}
                  onClick={() => handleUpdateOrderStatus(selectedOrder, modalStatusDraft)}
                  className="rounded bg-amber-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                >
                  {String(updatingOrderId) === String(selectedOrder.id) ? "Đang lưu..." : "Lưu trạng thái"}
                </button>
              </div>
            </div>

            {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 && (
              <div className="mt-4 border-t pt-3">
                <h4 className="mb-2 font-semibold">Sản phẩm trong đơn</h4>
                <div className="space-y-2 text-sm">
                  {selectedOrder.items.map((item, idx) => {
                    const catalogMatch =
                      catalogProducts.find((p) => item.product_id != null && String(p.id) === String(item.product_id)) ||
                      catalogProducts.find((p) => item.product_name && p.name?.toLowerCase() === String(item.product_name).toLowerCase());
                    const detailMatch = item.product_id != null ? productDetailsMap[String(item.product_id)] : null;
                    const matchedProduct = {
                      ...catalogMatch,
                      ...detailMatch,
                      variants: extractVariantsList(detailMatch).length ? extractVariantsList(detailMatch) : extractVariantsList(catalogMatch),
                    };
                    const variantLabel = getVariantLabel(item, matchedProduct);
                    const productTitle = item.product_name || matchedProduct?.name || "Sản phẩm";

                    return (
                      <div key={item.id || item.variant_id || idx} className="flex items-center justify-between gap-3 rounded border p-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={getProductImage(item, matchedProduct)} alt={productTitle} className="h-14 w-14 rounded-lg object-cover border shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{productTitle} × {item.quantity}</p>
                            {variantLabel && (
                              <p className="inline-block mt-0.5 rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-700">{variantLabel}</p>
                            )}
                          </div>
                        </div>
                        <span className="font-semibold shrink-0">{formatVND(item.subtotal ?? item.price ?? 0)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}