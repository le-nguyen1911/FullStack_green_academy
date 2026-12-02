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
const NO_LOGO = "https://placehold.co/120x120?text=No+Logo";
const INITIAL_FORM = { id: null, name: "", slug: "", description: "", logo_url: "", status: "active" };

const STATUS_OPTIONS = [
    { value: "active", label: "Hoạt động", dbValue: 1 },
    { value: "inactive", label: "Ngừng hoạt động", dbValue: 0 },
];

const PRODUCT_COUNT_FILTERS = [
    { value: "none", label: "Chưa có sản phẩm" },
    { value: "has_any", label: "Có sản phẩm" },
    { value: "gt_10", label: "Có trên 10 sản phẩm" },
    { value: "gt_50", label: "Có trên 50 sản phẩm" },
];

const SORTS = [
    { value: "newest", label: "Mới nhất" },
    { value: "oldest", label: "Cũ nhất" },
    { value: "name_asc", label: "Tên A đến Z" },
    { value: "name_desc", label: "Tên Z đến A" },
    { value: "products_asc", label: "Số lượng SP tăng dần" },
    { value: "products_desc", label: "Số lượng SP giảm dần" },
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

const toValidDate = (raw) => {
    if (!raw) return null;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
};

const formatDate = (item) => {
    const raw = getDateRaw(item);
    if (!raw) return "—";
    const d = toValidDate(raw);
    return d ? d.toLocaleDateString("vi-VN") : String(raw);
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

const resolveMediaUrl = (raw, fallback) => {
    if (!raw || typeof raw !== "string") return fallback;
    const clean = raw.trim();
    if (!clean) return fallback;
    if (["http://", "https://", "data:", "blob:"].some((p) => clean.startsWith(p))) return clean;
    try {
        return cld(clean, "w_120,f_auto,q_auto") || clean;
    } catch {
        return clean;
    }
};

const getLogoSrc = (raw) => resolveMediaUrl(raw, NO_LOGO);

const getProductImageSrc = (product) => {
    const firstImg = parseImageList(product?.images ?? product?.product_images)[0];
    const raw =
        product?.image_url ||
        product?.image ||
        product?.thumbnail ||
        (typeof firstImg === "object" ? firstImg?.url || firstImg?.image_url || firstImg?.src : firstImg) ||
        "";
    return resolveMediaUrl(raw, NO_IMAGE);
};

const getProductVariantBadge = (product) => {
    const variants = Array.isArray(product?.variants) ? product.variants : Array.isArray(product?.product_variants) ? product.product_variants : [];
    const firstVar = variants[0];
    return product?.variant_name || product?.variant_label || product?.unit_label || firstVar?.variant_name || firstVar?.name || firstVar?.title || "";
};

const belongsToBrand = (product, brand) => {
    if (!product || !brand) return false;
    const brandId = String(brand.id ?? "");
    const brandName = String(brand.name ?? "").trim().toLowerCase();

    const ids = [product?.brand_id, product?.brandId, product?.brand?.id].filter((v) => v != null && v !== "").map(String);
    if (brandId && ids.includes(brandId)) return true;

    const names = [product?.brand_name, product?.brandName, product?.brand?.name]
        .filter((v) => v != null && String(v).trim() !== "")
        .map((v) => String(v).trim().toLowerCase());
    return Boolean(brandName && names.includes(brandName));
};

const getProductCountValue = (brand, matchedProductsCount) => {
    const explicit = brand?.product_count ?? brand?.products_count ?? brand?.total_products ?? brand?.productCount ?? brand?.productsCount;
    if (explicit != null && explicit !== "" && !Number.isNaN(Number(explicit))) return Number(explicit);
    if (Array.isArray(brand?.products)) return brand.products.length;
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

const matchesDateRange = (item, fromStr, toStr) => {
    if (!fromStr && !toStr) return true;
    const dt = toValidDate(getDateRaw(item));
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

const matchesKeyword = (item, rawKw) => {
    const kw = String(rawKw || "").trim().toLowerCase();
    if (!kw) return true;
    return [item?.id, item?.name, item?.slug, item?.description, item?.logo_url].some((val) => String(val ?? "").toLowerCase().includes(kw));
};

const sortList = (list, sortKey, countResolver = () => 0) => {
    const arr = [...list];
    const byName = (a, b) => String(a?.name || "").localeCompare(String(b?.name || ""), "vi", { sensitivity: "base" });
    const byTime = (a, b, dir) => {
        const ta = toValidDate(getDateRaw(a))?.getTime() || 0;
        const tb = toValidDate(getDateRaw(b))?.getTime() || 0;
        if (ta !== tb) return dir * (ta - tb);
        return dir * String(a?.id || "").localeCompare(String(b?.id || ""));
    };

    if (sortKey === "name_asc") return arr.sort(byName);
    if (sortKey === "name_desc") return arr.sort((a, b) => byName(b, a));
    if (sortKey === "products_asc") return arr.sort((a, b) => countResolver(a) - countResolver(b));
    if (sortKey === "products_desc") return arr.sort((a, b) => countResolver(b) - countResolver(a));
    if (sortKey === "oldest") return arr.sort((a, b) => byTime(a, b, 1));
    return arr.sort((a, b) => byTime(a, b, -1));
};

const extractListPayload = (resData, arrayKey = "brands") => {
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

const uploadBrandLogoFile = async (file) => {
    const formData = new FormData();
    formData.append("images", file);
    formData.append("folder", "brands");

    const res = await api.post("manager/uploads/images", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

    const payload = res?.data?.data ?? res?.data ?? {};
    const firstItem = Array.isArray(payload)
        ? payload[0]
        : Array.isArray(payload?.images)
            ? payload.images[0]
            : payload;

    const url =
        typeof firstItem === "string"
            ? firstItem
            : firstItem?.url || firstItem?.secure_url || payload?.url || "";

    if (!url) {
        throw new Error("Không lấy được URL ảnh sau khi tải lên");
    }

    return String(url);
};

export default function ManagerBrands() {
    const [params, setParams] = useSearchParams();
    const query = params.toString();

    const [keyword, setKeyword] = useState(params.get("q") || "");
    const [msg, setMsg] = useState({ type: "", text: "" });
    const [brands, setBrands] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(INITIAL_FORM);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [detailBrand, setDetailBrand] = useState(null);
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

    const resolveBrandCount = (brand, catalogList = allProducts) => {
        const matched = catalogList.filter((p) => belongsToBrand(p, brand)).length;
        return getProductCountValue(brand, matched);
    };

    const fetchBrands = async (signal) => {
        setLoading(true);
        setLoadError("");
        try {
            const p = Object.fromEntries(new URLSearchParams(query));
            const requestedPage = Math.max(1, Number(p.page) || 1);
            const activeKeyword = String(p.q || "").trim();
            const activeStatus = String(p.status || "").trim().toLowerCase();
            const activeCountFilter = String(p.product_count || "all").trim();
            const fromDate = String(p.from || "").trim();
            const toDate = String(p.to || "").trim();
            const activeSort = String(p.sort || "newest").trim().toLowerCase();

            const needsFullList =
                Boolean(activeKeyword) ||
                (Boolean(activeStatus) && activeStatus !== "all") ||
                (activeCountFilter && activeCountFilter !== "all") ||
                Boolean(fromDate) ||
                Boolean(toDate) ||
                ["products_asc", "products_desc"].includes(activeSort);

            if (!needsFullList) {
                const res = await api.get("brands", { params: { page: requestedPage, limit: LIMIT, sort: activeSort }, signal });
                const { list, totalFromApi, totalPagesFromApi } = extractListPayload(res?.data, "brands");
                const sortedList = sortList(list, activeSort, (b) => resolveBrandCount(b));
                const total = totalFromApi != null ? totalFromApi : sortedList.length;
                const totalPages = Math.max(1, totalPagesFromApi != null ? totalPagesFromApi : Math.ceil(total / LIMIT));

                setBrands(sortedList);
                setPagination({ page: Math.min(requestedPage, totalPages), totalPages, total });
                return;
            }

            const firstRes = await api.get("brands", { params: { page: 1, limit: API_MAX_LIMIT, sort: activeSort }, signal });
            const firstParsed = extractListPayload(firstRes?.data, "brands");
            let allItems = [...firstParsed.list];
            const apiTotalPages = firstParsed.totalPagesFromApi ?? (firstParsed.totalFromApi != null ? Math.ceil(firstParsed.totalFromApi / API_MAX_LIMIT) : 1);

            for (let pageNum = 2; pageNum <= apiTotalPages; pageNum += 1) {
                if (signal?.aborted) return;
                const pageRes = await api.get("brands", { params: { page: pageNum, limit: API_MAX_LIMIT, sort: activeSort }, signal });
                const pageParsed = extractListPayload(pageRes?.data, "brands");
                if (!pageParsed.list.length) break;
                allItems = allItems.concat(pageParsed.list);
            }

            const filtered = allItems.filter(
                (brand) =>
                    (!activeKeyword || matchesKeyword(brand, activeKeyword)) &&
                    (!activeStatus || activeStatus === "all" || normalizeStatusValue(brand?.status) === activeStatus) &&
                    matchesProductCountFilter(resolveBrandCount(brand), activeCountFilter) &&
                    matchesDateRange(brand, fromDate, toDate),
            );

            const sorted = sortList(filtered, activeSort, (b) => resolveBrandCount(b));
            const total = sorted.length;
            const totalPages = Math.max(1, Math.ceil(total / LIMIT));
            const safePage = Math.min(Math.max(1, requestedPage), totalPages);

            setBrands(sorted.slice((safePage - 1) * LIMIT, safePage * LIMIT));
            setPagination({ page: safePage, totalPages, total });
        } catch (error) {
            if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
                console.log(error);
                setLoadError(error?.response?.data?.message || "Không thể tải danh sách thương hiệu");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const controller = new AbortController();
        fetchBrands(controller.signal);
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

    const openDetailModal = async (brand) => {
        if (!brand?.id) return;
        setDetailBrand(brand);
        setDetailLoading(true);
        const localMatched = allProducts.filter((p) => belongsToBrand(p, brand));
        setDetailProducts(localMatched);

        try {
            for (const url of [`brands/${brand.id}/products`, `products?brand_id=${brand.id}`]) {
                try {
                    const res = await api.get(url);
                    const parsed = extractListPayload(res?.data, "products");
                    const matched = url.startsWith("brands/") ? parsed.list : parsed.list.filter((p) => belongsToBrand(p, brand));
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

    const handleQuickStatusChange = async (brand, nextStatusKey) => {
        if (!brand?.id) return;
        const normalizedNext = normalizeStatusValue(nextStatusKey);
        if (normalizedNext === normalizeStatusValue(brand.status)) return;

        const statusInt = normalizedNext === "inactive" ? 0 : 1;
        setUpdatingId(brand.id);
        setMsg({ type: "", text: "" });

        try {
            await runWithFallback([
                () => api.patch(`brands/${brand.id}/status`, { status: statusInt }),
                () => api.patch(`brands/${brand.id}`, { status: statusInt }),
                () => api.put(`brands/${brand.id}`, { name: brand.name, description: brand.description ?? null, logo_url: brand.logo_url ?? null, status: statusInt }),
            ]);
        } catch (err) {
            setUpdatingId(null);
            console.log(err);
            setMsg({ type: "error", text: err?.response?.data?.message || "Không thể cập nhật trạng thái thương hiệu" });
            return;
        }

        setUpdatingId(null);
        setBrands((prev) => prev.map((item) => (String(item.id) === String(brand.id) ? { ...item, status: statusInt } : item)));
        setMsg({ type: "success", text: `Đã cập nhật thương hiệu "${brand.name}" sang "${getStatusLabel(statusInt)}"` });
    };

    const openCreateModal = () => {
        setForm(INITIAL_FORM);
        setSelectedFile(null);
        setFormError("");
        setModalOpen(true);
    };

    const openEditModal = (brand) => {
        setForm({
            id: brand.id,
            name: brand.name || "",
            slug: brand.slug || "",
            description: brand.description || "",
            logo_url: brand.logo_url || "",
            status: normalizeStatusValue(brand.status),
        });
        setSelectedFile(null);
        setFormError("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving || uploadingLogo) return;
        setModalOpen(false);
        setSelectedFile(null);
        setFormError("");
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setSelectedFile(file);
        setFormError("");
        setUploadingLogo(true);
        try {
            const uploadedUrl = await uploadBrandLogoFile(file);
            setForm((prev) => ({ ...prev, logo_url: uploadedUrl }));
        } catch (err) {
            console.log(err);
            setFormError(err?.response?.data?.message || err?.message || "Upload logo thất bại, bạn vẫn có thể dán URL logo trực tiếp.");
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const trimmedName = form.name.trim();
        if (!trimmedName) {
            setFormError("Vui lòng nhập tên thương hiệu.");
            return;
        }

        setSaving(true);
        setFormError("");
        setMsg({ type: "", text: "" });

        let finalLogoUrl = form.logo_url.trim() || null;
        try {
            if (selectedFile && !finalLogoUrl) {
                setUploadingLogo(true);
                finalLogoUrl = await uploadBrandLogoFile(selectedFile);
                setUploadingLogo(false);
            }

            const payload = {
                name: trimmedName,
                slug: form.slug.trim() || undefined,
                description: form.description.trim() || null,
                logo_url: finalLogoUrl,
                status: form.status === "inactive" ? 0 : 1,
            };

            if (form.id) {
                await api.put(`brands/${form.id}`, payload);
                setMsg({ type: "success", text: "Cập nhật thương hiệu thành công." });
            } else {
                await api.post("brands", payload);
                setMsg({ type: "success", text: "Thêm thương hiệu mới thành công." });
            }

            setModalOpen(false);
            setSelectedFile(null);
            await fetchBrands();
        } catch (err) {
            console.log(err);
            setFormError(err?.response?.data?.message || "Lưu thương hiệu thất bại");
        } finally {
            setUploadingLogo(false);
            setSaving(false);
        }
    };

    const handleDelete = async (brand) => {
        if (!brand?.id || !window.confirm(`Bạn có chắc muốn xóa thương hiệu "${brand.name}"?`)) return;
        try {
            await api.delete(`brands/${brand.id}`);
            setMsg({ type: "success", text: `Đã xóa thương hiệu "${brand.name}"` });
            await fetchBrands();
        } catch (err) {
            console.log(err);
            setMsg({ type: "error", text: err?.response?.data?.message || "Xóa thương hiệu thất bại" });
        }
    };

    const hasFilter = [...params.keys()].some((k) => k !== "page");

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Quản lý thương hiệu</h2>
                <button type="button" onClick={openCreateModal} className="rounded bg-amber-900 px-4 py-2 text-sm text-white hover:bg-amber-800">
                    + Thêm thương hiệu
                </button>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-3">
                <form onSubmit={handleSearchSubmit} className="flex items-center">
                    <div className="relative flex items-center">
                        <input
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Tìm tên thương hiệu, ID, slug..."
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

                <div className="flex items-center gap-1.5 text-sm">
                    <span className="text-stone-500">Từ</span>
                    <input type="date" value={params.get("from") || ""} onChange={(e) => update({ from: e.target.value })} className="rounded border bg-white px-2.5 py-1.5" />
                    <span className="text-stone-500">đến</span>
                    <input type="date" value={params.get("to") || ""} onChange={(e) => update({ to: e.target.value })} className="rounded border bg-white px-2.5 py-1.5" />
                </div>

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
                <span className="ml-auto text-sm text-stone-500">{pagination.total} thương hiệu</span>
            </div>

            <Notice type={msg.type}>{msg.text}</Notice>
            {loadError && (
                <p className="mb-3 text-red-600">
                    {loadError} <button type="button" onClick={() => fetchBrands()} className="underline">Thử lại</button>
                </p>
            )}

            <div className={`overflow-x-auto rounded-lg border bg-white ${loading ? "opacity-60" : ""}`}>
                <table className="w-full text-sm">
                    <thead className="bg-stone-100 text-left">
                        <tr>
                            <th className="p-3">Logo</th>
                            <th className="p-3">Tên thương hiệu</th>
                            <th className="p-3">Mô tả</th>
                            <th className="p-3">Ngày tạo</th>
                            <th className="p-3">Số lượng sản phẩm</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {brands.length === 0 && !loading && (
                            <tr>
                                <td colSpan="7" className="p-6 text-center text-stone-500">Không có thương hiệu</td>
                            </tr>
                        )}
                        {brands.map((brand) => {
                            const currentStatus = normalizeStatusValue(brand.status);
                            const isBusy = String(updatingId) === String(brand.id);
                            const productCount = resolveBrandCount(brand);

                            return (
                                <tr key={brand.id} className="border-t">
                                    <td className="p-3">
                                        <img src={getLogoSrc(brand.logo_url)} alt={brand.name} className="h-11 w-11 rounded-lg border object-cover" />
                                    </td>
                                    <td className="p-3 font-medium">{brand.name}</td>
                                    <td className="p-3 text-stone-600">{brand.description || "—"}</td>
                                    <td className="p-3 whitespace-nowrap">{formatDate(brand)}</td>
                                    <td className="p-3 whitespace-nowrap font-medium text-stone-800">{productCount}</td>
                                    <td className="p-3">
                                        <select
                                            value={currentStatus}
                                            disabled={isBusy}
                                            onChange={(e) => handleQuickStatusChange(brand, e.target.value)}
                                            aria-label={`Trạng thái thương hiệu ${brand.name}`}
                                            className="rounded border bg-white px-2.5 py-1.5 text-sm outline-none focus:border-amber-900 disabled:opacity-60"
                                        >
                                            {STATUS_OPTIONS.map((st) => (
                                                <option key={st.value} value={st.value}>{st.label}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="whitespace-nowrap p-3 text-right space-x-2">
                                        <button type="button" onClick={() => openDetailModal(brand)} className="rounded border border-stone-300 px-2.5 py-1 text-stone-700 hover:bg-stone-100" title="Xem thông tin & sản phẩm">
                                            <i className="fa-solid fa-eye"></i>
                                        </button>
                                        <button type="button" onClick={() => openEditModal(brand)} className="rounded border border-amber-900 px-2.5 py-1 text-amber-900 hover:bg-amber-900 hover:text-white" title="Sửa">
                                            <i className="fa-solid fa-pen"></i>
                                        </button>
                                        <button type="button" onClick={() => handleDelete(brand)} className="rounded border border-red-300 px-2.5 py-1 text-red-600 hover:bg-red-50" title="Xóa">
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

            {detailBrand && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold">Thông tin thương hiệu: {detailBrand.name}</h3>
                            <button
                                type="button"
                                onClick={() => {
                                    setDetailBrand(null);
                                    setDetailProducts([]);
                                }}
                                className="rounded border px-3 py-1 text-sm"
                            >
                                Đóng
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col sm:flex-row gap-4 rounded-lg bg-stone-50 p-4 text-sm">
                            <img src={getLogoSrc(detailBrand.logo_url)} alt={detailBrand.name} className="h-20 w-20 rounded-lg border object-cover shrink-0 bg-white" />
                            <div className="space-y-1">
                                <p><b>Mã thương hiệu:</b> {detailBrand.id}</p>
                                <p><b>Tên thương hiệu:</b> {detailBrand.name || "—"}</p>
                                {detailBrand.slug && <p><b>Slug:</b> {detailBrand.slug}</p>}
                                <p><b>Mô tả:</b> {detailBrand.description || "—"}</p>
                                <p><b>Ngày tạo:</b> {formatDate(detailBrand)}</p>
                                <p><b>Trạng thái:</b> {getStatusLabel(detailBrand.status)}</p>
                                <p><b>Số lượng sản phẩm:</b> {resolveBrandCount(detailBrand, detailProducts)}</p>
                            </div>
                        </div>

                        <div className="mt-4 border-t pt-3">
                            <h4 className="mb-2 font-semibold text-sm">Sản phẩm thuộc thương hiệu ({detailProducts.length})</h4>
                            {detailLoading ? (
                                <p className="py-4 text-center text-sm text-stone-500">Đang tải sản phẩm...</p>
                            ) : detailProducts.length === 0 ? (
                                <p className="py-4 text-center text-sm text-stone-500">Chưa có sản phẩm nào thuộc thương hiệu này</p>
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
                            <h3 className="text-lg font-bold">{form.id ? "Cập nhật thương hiệu" : "Thêm thương hiệu"}</h3>
                            <button type="button" onClick={closeModal} disabled={saving || uploadingLogo} className="rounded border px-3 py-1 text-sm">Đóng</button>
                        </div>

                        {formError && <p className="mt-3 rounded bg-red-50 p-2.5 text-sm text-red-600">{formError}</p>}

                        <form onSubmit={handleSave} className="mt-4 space-y-4 text-sm">
                            <div>
                                <label className="mb-1 block font-medium">Tên thương hiệu *</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                                    className="w-full rounded border px-3 py-2 outline-none focus:border-amber-900"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1 block font-medium">Logo thương hiệu</label>
                                <div className="flex items-center gap-3">
                                    <img src={getLogoSrc(form.logo_url)} alt="Preview logo" className="h-14 w-14 rounded-lg border object-cover shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            disabled={uploadingLogo || saving}
                                            className="block w-full text-xs text-stone-600 file:mr-2 file:rounded file:border-0 file:bg-amber-900 file:px-3 file:py-1.5 file:text-white hover:file:bg-amber-800"
                                        />
                                        <input
                                            value={form.logo_url}
                                            onChange={(e) => setForm((prev) => ({ ...prev, logo_url: e.target.value }))}
                                            placeholder="Hoặc dán URL / public_id logo..."
                                            className="w-full rounded border px-3 py-1.5 outline-none focus:border-amber-900"
                                        />
                                    </div>
                                </div>
                                {uploadingLogo && <p className="mt-1 text-xs text-amber-800">Đang tải logo lên...</p>}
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
                                <button type="button" onClick={closeModal} disabled={saving || uploadingLogo} className="rounded border px-4 py-2 hover:bg-stone-50">Hủy</button>
                                <button type="submit" disabled={saving || uploadingLogo} className="rounded bg-amber-900 px-4 py-2 text-white hover:bg-amber-800 disabled:opacity-60">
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