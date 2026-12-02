import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../util/axios";
import { cld } from "../../util/image";
import { formatVND } from "../../util/format";
import Notice from "@/components/manager/Notice";
import Pagination from "@/components/Panigation";
import "@fortawesome/fontawesome-free/css/all.min.css";

const LIMIT = 10;
const API_MAX_LIMIT = 50;
const NO_IMAGE = "https://placehold.co/120x120?text=No+Image";
const INITIAL_FORM = { id: null, name: "", slug: "", description: "", status: "active" };

const STATUS_OPTIONS = [
    { value: "active", label: "Hoạt động", dbValue: 1 },
    { value: "inactive", label: "Ngừng hoạt động", dbValue: 0 },
];

const PRODUCT_COUNT_FILTERS = [
    { value: "none", label: "Chưa có sản phẩm" },
    { value: "has_any", label: "Có sản phẩm" },
    { value: "gt_10", label: "Trên 10 sản phẩm" },
    { value: "gt_50", label: "Trên 50 sản phẩm" },
];

const SORTS = [
    { value: "newest", label: "Mới nhất" },
    { value: "oldest", label: "Cũ nhất" },
    { value: "name_asc", label: "Tên A đến Z" },
    { value: "name_desc", label: "Tên Z đến A" },
];

const normalizeStatusValue = (raw) => {
    if (raw === 1 || raw === "1" || raw === true) return "active";
    if (raw === 0 || raw === "0" || raw === false) return "inactive";
    const val = String(raw ?? "").trim().toLowerCase();
    if (["active", "hoạt động", "hoat dong", "enabled"].includes(val)) return "active";
    if (["inactive", "ngừng hoạt động", "ngung hoat dong", "disabled"].includes(val)) return "inactive";
    return "active";
};

const getStatusLabel = (raw) => STATUS_OPTIONS.find((s) => s.value === normalizeStatusValue(raw))?.label || "Hoạt động";
const getDateRaw = (item) => item?.created_at ?? item?.createdAt ?? null;
const getProductPriceRaw = (p) => p?.price ?? p?.sale_price ?? p?.min_price ?? p?.unit_price ?? null;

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

const getProductImageSrc = (product) => {
    const firstImg = parseImageList(product?.images ?? product?.product_images)[0];
    const raw =
        product?.image_url ||
        product?.image ||
        product?.thumbnail ||
        (typeof firstImg === "object" ? firstImg?.url || firstImg?.image_url || firstImg?.src : firstImg) ||
        "";

    if (!raw || typeof raw !== "string") return NO_IMAGE;
    const clean = raw.trim();
    if (!clean) return NO_IMAGE;
    if (["http://", "https://", "data:", "blob:"].some((p) => clean.startsWith(p))) return clean;
    try {
        return cld(clean, "w_120,f_auto,q_auto") || clean;
    } catch {
        return clean;
    }
};

const getProductVariantBadge = (product) => {
    const variants = Array.isArray(product?.variants) ? product.variants : Array.isArray(product?.product_variants) ? product.product_variants : [];
    const firstVar = variants[0];
    return product?.variant_name || product?.variant_label || product?.unit_label || firstVar?.variant_name || firstVar?.name || firstVar?.title || "";
};

const belongsToCategory = (product, category) => {
    if (!product || !category) return false;
    const catId = String(category.id ?? "");
    const catName = String(category.name ?? "").trim().toLowerCase();

    const ids = [product?.category_id, product?.categoryId, product?.category?.id].filter((v) => v != null && v !== "").map(String);
    if (catId && ids.includes(catId)) return true;

    const names = [product?.category_name, product?.categoryName, product?.category?.name]
        .filter((v) => v != null && String(v).trim() !== "")
        .map((v) => String(v).trim().toLowerCase());
    return Boolean(catName && names.includes(catName));
};

const getProductCountValue = (category, matchedProductsCount) => {
    const explicit = category?.product_count ?? category?.products_count ?? category?.total_products ?? category?.productCount ?? category?.productsCount;
    if (explicit != null && explicit !== "" && !Number.isNaN(Number(explicit))) return Number(explicit);
    if (Array.isArray(category?.products)) return category.products.length;
    return matchedProductsCount ?? 0;
};

const matchesProductCountFilter = (count, filterVal) => {
    if (!filterVal || filterVal === "all") return true;
    const n = Number(count) || 0;
    if (filterVal === "none") return n === 0;
    if (filterVal === "has_any") return n > 0;
    if (filterVal === "gt_10") return n > 10;
    if (filterVal === "gt_50") return n > 50;
    return true;
};

const matchesKeyword = (item, rawKw) => {
    const kw = String(rawKw || "").trim().toLowerCase();
    if (!kw) return true;
    return [item?.id, item?.name, item?.slug, item?.description].some((val) => String(val ?? "").toLowerCase().includes(kw));
};

const sortList = (list, sortKey) => {
    const arr = [...list];
    const byName = (a, b) => String(a?.name || "").localeCompare(String(b?.name || ""), "vi", { sensitivity: "base" });
    const byTime = (a, b, dir) => {
        const ta = new Date(getDateRaw(a) || 0).getTime() || 0;
        const tb = new Date(getDateRaw(b) || 0).getTime() || 0;
        if (ta !== tb) return dir * (ta - tb);
        return dir * String(a?.id || "").localeCompare(String(b?.id || ""));
    };

    if (sortKey === "name_asc") return arr.sort(byName);
    if (sortKey === "name_desc") return arr.sort((a, b) => byName(b, a));
    if (sortKey === "oldest") return arr.sort((a, b) => byTime(a, b, 1));
    return arr.sort((a, b) => byTime(a, b, -1));
};

const extractListPayload = (resData, arrayKey = "categories") => {
    const root = resData ?? {};
    const payload = root?.data && typeof root.data === "object" && !Array.isArray(root.data) ? root.data : root;
    const list = [payload?.items, payload?.[arrayKey], payload?.products, payload?.rows, payload, root?.data].find(Array.isArray) || [];
    const totalRaw = payload?.total ?? payload?.totalItems ?? payload?.total_items ?? payload?.pagination?.total ?? root?.total ?? root?.pagination?.total;
    const pagesRaw = payload?.totalPages ?? payload?.total_pages ?? payload?.pagination?.totalPages ?? payload?.pagination?.total_pages ?? root?.totalPages ?? root?.total_pages;

    return {
        list,
        totalFromApi: totalRaw != null ? Number(totalRaw) || 0 : null,
        totalPagesFromApi: pagesRaw != null ? Number(pagesRaw) || 1 : null,
    };
};

const runWithFallback = async (attempts) => {
    let lastErr = null;
    for (const run of attempts) {
        try {
            return await run();
        } catch (err) {
            lastErr = err;
            const code = err?.response?.status;
            if (code && ![404, 405].includes(code)) break;
        }
    }
    throw lastErr;
};

export default function ManagerCategories() {
    const [params, setParams] = useSearchParams();
    const query = params.toString();

    const [keyword, setKeyword] = useState(params.get("q") || "");
    const [msg, setMsg] = useState({ type: "", text: "" });
    const [categories, setCategories] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(INITIAL_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [detailCategory, setDetailCategory] = useState(null);
    const [detailProducts, setDetailProducts] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);

    const fetchAllProductsCatalog = async () => {
        try {
            const firstRes = await api.get("products", { params: { page: 1, limit: API_MAX_LIMIT } });
            const firstParsed = extractListPayload(firstRes?.data, "products");
            let list = [...firstParsed.list];
            const totalPages = firstParsed.totalPagesFromApi ?? (firstParsed.totalFromApi != null ? Math.ceil(firstParsed.totalFromApi / API_MAX_LIMIT) : 1);

            for (let p = 2; p <= Math.min(totalPages, 10); p += 1) {
                const nextRes = await api.get("products", { params: { page: p, limit: API_MAX_LIMIT } });
                const nextParsed = extractListPayload(nextRes?.data, "products");
                if (!nextParsed.list.length) break;
                list = list.concat(nextParsed.list);
            }
            setAllProducts(list);
            return list;
        } catch {
            return [];
        }
    };

    const fetchCategories = async (signal) => {
        setLoading(true);
        setLoadError("");
        try {
            const p = Object.fromEntries(new URLSearchParams(query));
            const requestedPage = Math.max(1, Number(p.page) || 1);
            const activeKeyword = String(p.q || "").trim();
            const activeStatus = String(p.status || "").trim().toLowerCase();
            const activeCountFilter = String(p.product_count || "all").trim();
            const activeSort = String(p.sort || "newest").trim().toLowerCase();

            const hasAnyFilter =
                Boolean(activeKeyword) ||
                (Boolean(activeStatus) && activeStatus !== "all") ||
                (activeCountFilter && activeCountFilter !== "all");

            if (!hasAnyFilter) {
                const res = await api.get("categories", { params: { page: requestedPage, limit: LIMIT, sort: activeSort }, signal });
                const { list, totalFromApi, totalPagesFromApi } = extractListPayload(res?.data, "categories");
                const sortedList = sortList(list, activeSort);
                const total = totalFromApi != null ? totalFromApi : sortedList.length;
                const totalPages = Math.max(1, totalPagesFromApi != null ? totalPagesFromApi : Math.ceil(total / LIMIT));

                setCategories(sortedList);
                setPagination({ page: Math.min(requestedPage, totalPages), totalPages, total });
                return;
            }

            const firstRes = await api.get("categories", { params: { page: 1, limit: API_MAX_LIMIT, sort: activeSort }, signal });
            const firstParsed = extractListPayload(firstRes?.data, "categories");
            let allItems = [...firstParsed.list];
            const apiTotalPages = firstParsed.totalPagesFromApi ?? (firstParsed.totalFromApi != null ? Math.ceil(firstParsed.totalFromApi / API_MAX_LIMIT) : 1);

            for (let pageNum = 2; pageNum <= apiTotalPages; pageNum += 1) {
                if (signal?.aborted) return;
                const pageRes = await api.get("categories", { params: { page: pageNum, limit: API_MAX_LIMIT, sort: activeSort }, signal });
                const pageParsed = extractListPayload(pageRes?.data, "categories");
                if (!pageParsed.list.length) break;
                allItems = allItems.concat(pageParsed.list);
            }

            const filtered = allItems.filter((cat) => {
                const matchedCount = allProducts.filter((prod) => belongsToCategory(prod, cat)).length;
                return (
                    (!activeKeyword || matchesKeyword(cat, activeKeyword)) &&
                    (!activeStatus || activeStatus === "all" || normalizeStatusValue(cat?.status) === activeStatus) &&
                    matchesProductCountFilter(getProductCountValue(cat, matchedCount), activeCountFilter)
                );
            });

            const sorted = sortList(filtered, activeSort);
            const total = sorted.length;
            const totalPages = Math.max(1, Math.ceil(total / LIMIT));
            const safePage = Math.min(Math.max(1, requestedPage), totalPages);

            setCategories(sorted.slice((safePage - 1) * LIMIT, safePage * LIMIT));
            setPagination({ page: safePage, totalPages, total });
        } catch (error) {
            if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
                console.log(error);
                setLoadError(error?.response?.data?.message || "Không thể tải danh sách danh mục");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const controller = new AbortController();
        fetchCategories(controller.signal);
        return () => controller.abort();
    }, [query, allProducts]);

    useEffect(() => {
        fetchAllProductsCatalog();
    }, []);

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

    const openDetailModal = async (category) => {
        if (!category?.id) return;
        setDetailCategory(category);
        setDetailLoading(true);
        const localMatched = allProducts.filter((p) => belongsToCategory(p, category));
        setDetailProducts(localMatched);

        try {
            for (const url of [`categories/${category.id}/products`, `products?category_id=${category.id}`]) {
                try {
                    const res = await api.get(url);
                    const parsed = extractListPayload(res?.data, "products");
                    const matched = url.startsWith("categories/") ? parsed.list : parsed.list.filter((p) => belongsToCategory(p, category));
                    if (matched.length > 0 || Array.isArray(parsed.list)) {
                        setDetailProducts(matched.length > 0 ? matched : localMatched);
                        break;
                    }
                } catch (err) {
                    if (err?.response?.status !== 404) break;
                }
            }
        } finally {
            setDetailLoading(false);
        }
    };

    const handleQuickStatusChange = async (category, nextStatusKey) => {
        if (!category?.id) return;
        const normalizedNext = normalizeStatusValue(nextStatusKey);
        if (normalizedNext === normalizeStatusValue(category.status)) return;

        const statusInt = normalizedNext === "inactive" ? 0 : 1;
        setUpdatingId(category.id);
        setMsg({ type: "", text: "" });

        try {
            await runWithFallback([
                () => api.patch(`categories/${category.id}/status`, { status: statusInt }),
                () => api.patch(`categories/${category.id}`, { status: statusInt }),
                () => api.put(`categories/${category.id}`, { name: category.name, description: category.description ?? null, status: statusInt }),
            ]);
        } catch (err) {
            setUpdatingId(null);
            console.log(err);
            setMsg({ type: "error", text: err?.response?.data?.message || "Không thể cập nhật trạng thái danh mục" });
            return;
        }

        setUpdatingId(null);
        setCategories((prev) => prev.map((item) => (String(item.id) === String(category.id) ? { ...item, status: statusInt } : item)));
        setMsg({ type: "success", text: `Đã cập nhật danh mục "${category.name}" sang "${getStatusLabel(statusInt)}"` });
    };

    const openCreateModal = () => {
        setForm(INITIAL_FORM);
        setFormError("");
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        setForm({
            id: category.id,
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            status: normalizeStatusValue(category.status),
        });
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;
        setModalOpen(false);
        setFormError("");
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const trimmedName = form.name.trim();
        if (!trimmedName) {
            setFormError("Vui lòng nhập tên danh mục.");
            return;
        }

        setSaving(true);
        setFormError("");
        setMsg({ type: "", text: "" });

        const payload = {
            name: trimmedName,
            slug: form.slug.trim() || undefined,
            description: form.description.trim() || null,
            status: form.status === "inactive" ? 0 : 1,
        };

        try {
            if (form.id) {
                await api.put(`categories/${form.id}`, payload);
                setMsg({ type: "success", text: "Cập nhật danh mục thành công." });
            } else {
                await api.post("categories", payload);
                setMsg({ type: "success", text: "Thêm danh mục mới thành công." });
            }
            setModalOpen(false);
            await fetchCategories();
        } catch (err) {
            console.log(err);
            setFormError(err?.response?.data?.message || "Lưu danh mục thất bại");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (category) => {
        if (!category?.id || !window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) return;
        try {
            await api.delete(`categories/${category.id}`);
            setMsg({ type: "success", text: `Đã xóa danh mục "${category.name}"` });
            await fetchCategories();
        } catch (err) {
            console.log(err);
            setMsg({ type: "error", text: err?.response?.data?.message || "Xóa danh mục thất bại" });
        }
    };

    const hasFilter = [...params.keys()].some((k) => k !== "page");

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Quản lý danh mục</h2>
                <button type="button" onClick={openCreateModal} className="rounded bg-amber-900 px-4 py-2 text-sm text-white hover:bg-amber-800">
                    + Thêm danh mục
                </button>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-3">
                <form onSubmit={handleSearchSubmit} className="flex items-center">
                    <div className="relative flex items-center">
                        <input
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Tìm tên danh mục, ID, slug..."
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
                    className="rounded border bg-white px-3 py-2"
                >
                    <option value="all">Tất cả trạng thái</option>
                    {STATUS_OPTIONS.map((st) => (
                        <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                </select>

                <select
                    value={params.get("product_count") || "all"}
                    onChange={(e) => update({ product_count: e.target.value === "all" ? "" : e.target.value })}
                    className="rounded border bg-white px-3 py-2"
                >
                    <option value="all">Tất cả số lượng SP</option>
                    {PRODUCT_COUNT_FILTERS.map((f) => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                </select>

                <select value={params.get("sort") || "newest"} onChange={(e) => update({ sort: e.target.value })} className="rounded border bg-white px-3 py-2">
                    {SORTS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>

                {hasFilter && (
                    <button type="button" onClick={() => setParams({})} className="text-sm text-amber-900 underline">
                        Xóa bộ lọc
                    </button>
                )}
                <span className="ml-auto text-sm text-stone-500">{pagination.total} danh mục</span>
            </div>

            <Notice type={msg.type}>{msg.text}</Notice>
            {loadError && (
                <p className="mb-3 text-red-600">
                    {loadError} <button type="button" onClick={() => fetchCategories()} className="underline">Thử lại</button>
                </p>
            )}

            <div className={`overflow-x-auto rounded-lg border bg-white ${loading ? "opacity-60" : ""}`}>
                <table className="w-full text-sm">
                    <thead className="bg-stone-100 text-left">
                        <tr>
                            <th className="p-3">Tên danh mục</th>
                            <th className="p-3">Mô tả</th>
                            <th className="p-3">Số lượng sản phẩm</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 && !loading && (
                            <tr>
                                <td colSpan="5" className="p-6 text-center text-stone-500">Không có danh mục</td>
                            </tr>
                        )}
                        {categories.map((category) => {
                            const currentStatus = normalizeStatusValue(category.status);
                            const isBusy = String(updatingId) === String(category.id);
                            const matchedCount = allProducts.filter((p) => belongsToCategory(p, category)).length;
                            const productCount = getProductCountValue(category, matchedCount);

                            return (
                                <tr key={category.id} className="border-t">
                                    <td className="p-3 font-medium">{category.name}</td>
                                    <td className="p-3 text-stone-600">{category.description || "—"}</td>
                                    <td className="p-3 whitespace-nowrap font-medium text-stone-800">{productCount}</td>
                                    <td className="p-3">
                                        <select
                                            value={currentStatus}
                                            disabled={isBusy}
                                            onChange={(e) => handleQuickStatusChange(category, e.target.value)}
                                            aria-label={`Trạng thái danh mục ${category.name}`}
                                            className="rounded border bg-white px-2.5 py-1.5 text-sm outline-none focus:border-amber-900 disabled:opacity-60"
                                        >
                                            {STATUS_OPTIONS.map((st) => (
                                                <option key={st.value} value={st.value}>{st.label}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="whitespace-nowrap p-3 text-right space-x-2">
                                        <button type="button" onClick={() => openDetailModal(category)} className="rounded border border-stone-300 px-2.5 py-1 text-stone-700 hover:bg-stone-100" title="Xem thông tin & sản phẩm">
                                            <i className="fa-solid fa-eye"></i>
                                        </button>
                                        <button type="button" onClick={() => openEditModal(category)} className="rounded border border-amber-900 px-2.5 py-1 text-amber-900 hover:bg-amber-900 hover:text-white" title="Sửa">
                                            <i className="fa-solid fa-pen"></i>
                                        </button>
                                        <button type="button" onClick={() => handleDelete(category)} className="rounded border border-red-300 px-2.5 py-1 text-red-600 hover:bg-red-50" title="Xóa">
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={(n) => update({ page: n })} />

            {detailCategory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold">Thông tin danh mục: {detailCategory.name}</h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setDetailCategory(null);
                                    setDetailProducts([]);
                                }}
                                className="rounded border px-3 py-1 text-sm"
                            >
                                Đóng
                            </button>
                        </div>

                        <div className="mt-4 space-y-1.5 rounded-lg bg-stone-50 p-4 text-sm">
                            <p><b>Mã danh mục:</b> {detailCategory.id}</p>
                            <p><b>Tên danh mục:</b> {detailCategory.name || "—"}</p>
                            {detailCategory.slug && <p><b>Slug:</b> {detailCategory.slug}</p>}
                            <p><b>Mô tả:</b> {detailCategory.description || "—"}</p>
                            <p><b>Trạng thái:</b> {getStatusLabel(detailCategory.status)}</p>
                            <p><b>Số lượng sản phẩm:</b> {getProductCountValue(detailCategory, detailProducts.length)}</p>
                        </div>

                        <div className="mt-4 border-t pt-3">
                            <h4 className="mb-2 font-semibold text-sm">Sản phẩm thuộc danh mục ({detailProducts.length})</h4>
                            {detailLoading ? (
                                <p className="py-4 text-center text-sm text-stone-500">Đang tải sản phẩm...</p>
                            ) : detailProducts.length === 0 ? (
                                <p className="py-4 text-center text-sm text-stone-500">Chưa có sản phẩm nào thuộc danh mục này</p>
                            ) : (
                                <div className="space-y-2.5 text-sm">
                                    {detailProducts.map((prod, idx) => {
                                        const priceVal = getProductPriceRaw(prod);
                                        const variantLabel = getProductVariantBadge(prod);
                                        return (
                                            <div key={prod.id || idx} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <img src={getProductImageSrc(prod)} alt={prod.name || "Sản phẩm"} className="h-14 w-14 rounded-lg border object-cover shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-stone-900 truncate">{prod.name || "Sản phẩm"} × {prod?.quantity ?? 1}</p>
                                                        {variantLabel && (
                                                            <span className="mt-1 inline-block rounded bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">{variantLabel}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="font-bold text-stone-900 shrink-0">{priceVal == null ? "—" : formatVND(priceVal)}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold">{form.id ? "Cập nhật danh mục" : "Thêm danh mục"}</h3>
                            <button type="button" onClick={closeModal} disabled={saving} className="rounded border px-3 py-1 text-sm">Đóng</button>
                        </div>

                        {formError && <p className="mt-3 rounded bg-red-50 p-2.5 text-sm text-red-600">{formError}</p>}

                        <form onSubmit={handleSave} className="mt-4 space-y-4 text-sm">
                            <div>
                                <label className="mb-1 block font-medium">Tên danh mục *</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                                    className="w-full rounded border px-3 py-2 outline-none focus:border-amber-900"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block font-medium">Mô tả</label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                    className="w-full rounded border px-3 py-2 outline-none focus:border-amber-900"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block font-medium">Trạng thái</label>
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                                    className="w-full rounded border bg-white px-3 py-2"
                                >
                                    {STATUS_OPTIONS.map((st) => (
                                        <option key={st.value} value={st.value}>{st.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={closeModal} disabled={saving} className="rounded border px-4 py-2 hover:bg-stone-50">Hủy</button>
                                <button type="submit" disabled={saving} className="rounded bg-amber-900 px-4 py-2 text-white hover:bg-amber-800 disabled:opacity-60">
                                    {saving ? "Đang lưu..." : "Lưu"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}