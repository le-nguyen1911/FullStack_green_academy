import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const findTokenInValue = (val, depth = 0) => {
    if (!val || depth > 4) return "";
    if (typeof val === "string") {
        const clean = val.replace(/^Bearer\s+/i, "").trim();
        if (clean.split(".").length === 3 || clean.length > 20) return clean;
        return "";
    }
    if (typeof val === "object") {
        const priorityKeys = [
            "token",
            "accessToken",
            "access_token",
            "authToken",
            "auth_token",
            "jwt",
            "data",
        ];
        for (const k of priorityKeys) {
            if (val[k]) {
                const found = findTokenInValue(val[k], depth + 1);
                if (found) return found;
            }
        }
        for (const v of Object.values(val)) {
            const found = findTokenInValue(v, depth + 1);
            if (found) return found;
        }
    }
    return "";
};

const getAuthToken = () => {
    const storages = [window.localStorage, window.sessionStorage];
    for (const store of storages) {
        if (!store) continue;
        for (let i = 0; i < store.length; i += 1) {
            const key = store.key(i);
            const raw = store.getItem(key);
            if (!raw) continue;
            try {
                const parsed = JSON.parse(raw);
                const found = findTokenInValue(parsed);
                if (found) return found;
            } catch (_) {
                const found = findTokenInValue(raw);
                if (found) return found;
            }
        }
    }
    return "";
};

const apiClient = axios.create({
    baseURL: axios.defaults.baseURL || "http://localhost:3000/api",
    withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers = config.headers || {};
        if (!config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

const normalizeStatusValue = (raw) => {
    if (raw === 1 || raw === "1" || raw === true) return "active";
    if (raw === 0 || raw === "0" || raw === false) return "inactive";

    const val = String(raw || "").trim().toLowerCase();
    if (["active", "hoạt động", "hoat dong", "enabled", "published"].includes(val)) {
        return "active";
    }
    if (["inactive", "ngừng hoạt động", "ngung hoat dong", "disabled", "hidden"].includes(val)) {
        return "inactive";
    }
    return "active";
};

const formatDate = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

const toSlug = (text = "") =>
    String(text || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

const INITIAL_FORM = {
    id: null,
    name: "",
    slug: "",
    description: "",
    image_url: "",
    status: "active",
};

export default function ManagerCategories() {
    const [searchParams, setSearchParams] = useSearchParams();

    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(
        MAX_LIMIT,
        Math.max(1, parseInt(searchParams.get("limit") || String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT)
    );
    const q = searchParams.get("q") || "";
    const status = searchParams.get("status") || "all";
    const range = searchParams.get("range") || "all";
    const sort = searchParams.get("sort") || "newest";

    const [searchInput, setSearchInput] = useState(q);
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: DEFAULT_LIMIT,
        total: 0,
        total_pages: 1,
        has_next: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState({ type: "", message: "" });

    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(INITIAL_FORM);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        setSearchInput(q);
    }, [q]);

    const updateParams = useCallback(
        (patch) => {
            const next = new URLSearchParams(searchParams);
            Object.entries(patch).forEach(([key, val]) => {
                if (
                    val === undefined ||
                    val === null ||
                    val === "" ||
                    (key === "status" && val === "all") ||
                    (key === "range" && val === "all") ||
                    (key === "sort" && val === "newest") ||
                    (key === "page" && Number(val) === 1)
                ) {
                    next.delete(key);
                } else {
                    next.set(key, String(val));
                }
            });
            setSearchParams(next, { replace: true });
        },
        [searchParams, setSearchParams]
    );

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = {
                page,
                limit: Math.min(limit, MAX_LIMIT),
                sort,
            };
            if (q.trim()) params.q = q.trim();
            if (status && status !== "all") params.status = status;
            if (range && range !== "all") params.range = range;

            const res = await apiClient.get("/categories", { params });
            const payload = res?.data;

            const list = Array.isArray(payload?.items)
                ? payload.items
                : Array.isArray(payload?.data)
                    ? payload.data
                    : Array.isArray(payload)
                        ? payload
                        : [];

            const pg = payload?.pagination || {};
            const total = Number(pg.total ?? list.length);
            const safeLim = Math.min(MAX_LIMIT, Math.max(1, Number(pg.limit ?? limit)));
            const totalPages = Math.max(1, Number(pg.total_pages ?? Math.ceil(total / safeLim)));
            const currentPage = Math.max(1, Number(pg.page ?? page));

            setItems(list);
            setPagination({
                page: currentPage,
                limit: safeLim,
                total,
                total_pages: totalPages,
                has_next: Boolean(pg.has_next ?? currentPage < totalPages),
            });
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Không thể tải danh sách danh mục";
            setError(msg);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [page, limit, q, status, range, sort]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        updateParams({ q: searchInput.trim(), page: 1 });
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
            image_url: category.image_url || "",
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
        try {
            const payload = {
                name: trimmedName,
                slug: form.slug.trim() || toSlug(trimmedName),
                description: form.description.trim(),
                image_url: form.image_url.trim(),
                status: form.status === "inactive" ? 0 : 1,
            };

            if (form.id) {
                await apiClient.put(`/categories/${form.id}`, payload);
                setNotice({ type: "success", message: "Cập nhật danh mục thành công." });
            } else {
                await apiClient.post("/categories", payload);
                setNotice({ type: "success", message: "Thêm danh mục mới thành công." });
            }

            setModalOpen(false);
            await fetchCategories();
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Lưu danh mục thất bại";
            setFormError(msg);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (category) => {
        if (!category?.id) return;
        const confirmed = window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`);
        if (!confirmed) return;

        try {
            await apiClient.delete(`/categories/${category.id}`);
            setNotice({ type: "success", message: "Đã xóa danh mục." });
            await fetchCategories();
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Xóa danh mục thất bại";
            setNotice({ type: "error", message: msg });
        }
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h1 className="text-2xl font-bold text-gray-800">Quản lý danh mục</h1>
                <button
                    type="button"
                    onClick={openCreateModal}
                    className="px-4 py-2 rounded-lg bg-amber-900 text-white font-medium hover:bg-amber-800 transition"
                >
                    + Thêm danh mục
                </button>
            </div>

            {notice.message && (
                <div
                    className={`mb-4 px-4 py-3 rounded-lg border flex items-center justify-between text-sm ${notice.type === "error"
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                        }`}
                >
                    <span>{notice.message}</span>
                    <button
                        type="button"
                        onClick={() => setNotice({ type: "", message: "" })}
                        className="ml-3 font-bold opacity-70 hover:opacity-100"
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Tìm tên, mô tả, mã..."
                        className="px-3 py-2 border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-amber-900 text-white font-medium hover:bg-amber-800 transition"
                    >
                        Tìm
                    </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={status}
                        onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
                        className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="active">Hoạt động</option>
                        <option value="inactive">Ngừng hoạt động</option>
                    </select>

                    <select
                        value={range}
                        onChange={(e) => updateParams({ range: e.target.value, page: 1 })}
                        className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                        <option value="all">Tất cả thời gian</option>
                        <option value="today">Hôm nay</option>
                        <option value="7d">7 ngày qua</option>
                        <option value="30d">30 ngày qua</option>
                    </select>

                    <select
                        value={sort}
                        onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
                        className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                        <option value="newest">Mới nhất</option>
                        <option value="oldest">Cũ nhất</option>
                        <option value="name_asc">Tên A → Z</option>
                        <option value="name_desc">Tên Z → A</option>
                    </select>

                    <span className="text-sm text-gray-500 ml-2">
                        {pagination.total} danh mục
                    </span>
                </div>
            </div>

            {error && (
                <div className="mb-4 text-red-600 flex items-center gap-2">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={fetchCategories}
                        className="underline font-medium hover:text-red-800"
                    >
                        Thử lại
                    </button>
                </div>
            )}

            <div className="overflow-x-auto bg-white border border-gray-200 rounded-xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200 bg-gray-50 text-sm font-semibold text-gray-700">
                            <th className="py-3 px-4">Ảnh</th>
                            <th className="py-3 px-4">Tên danh mục</th>
                            <th className="py-3 px-4">Mô tả</th>
                            <th className="py-3 px-4">Ngày tạo</th>
                            <th className="py-3 px-4">Trạng thái</th>
                            <th className="py-3 px-4 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-500">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : items.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-500">
                                    Không có danh mục
                                </td>
                            </tr>
                        ) : (
                            items.map((category) => {
                                const st = normalizeStatusValue(category.status);
                                return (
                                    <tr key={category.id} className="hover:bg-gray-50">
                                        <td className="py-3 px-4">
                                            {category.image_url ? (
                                                <img
                                                    src={category.image_url}
                                                    alt={category.name}
                                                    className="w-10 h-10 object-cover rounded-lg border border-gray-200"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                                                    N/A
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 font-medium text-gray-900">
                                            {category.name}
                                        </td>
                                        <td className="py-3 px-4 text-gray-600 max-w-md truncate">
                                            {category.description || "—"}
                                        </td>
                                        <td className="py-3 px-4 text-gray-600">
                                            {formatDate(category.created_at)}
                                        </td>
                                        <td className="py-3 px-4">
                                            {st === "active" ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                                    Hoạt động
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
                                                    Ngừng hoạt động
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-right space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(category)}
                                                className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100"
                                            >
                                                Sửa
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(category)}
                                                className="px-3 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50"
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                <span>
                    Trang {pagination.page} / {pagination.total_pages} ({pagination.total} bản ghi)
                </span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() => updateParams({ page: pagination.page - 1 })}
                        className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-40 hover:bg-gray-50"
                    >
                        Trước
                    </button>
                    <button
                        type="button"
                        disabled={pagination.page >= pagination.total_pages}
                        onClick={() => updateParams({ page: pagination.page + 1 })}
                        className="px-3 py-1.5 rounded border border-gray-300 bg-white disabled:opacity-40 hover:bg-gray-50"
                    >
                        Sau
                    </button>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            {form.id ? "Cập nhật danh mục" : "Thêm danh mục"}
                        </h2>

                        {formError && (
                            <div className="mb-3 p-2.5 rounded bg-red-50 text-red-700 text-sm">
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tên danh mục *
                                </label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setForm((prev) => ({
                                            ...prev,
                                            name: val,
                                            slug: prev.id ? prev.slug : toSlug(val),
                                        }));
                                    }}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Slug
                                </label>
                                <input
                                    type="text"
                                    value={form.slug}
                                    onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Ảnh URL
                                </label>
                                <input
                                    type="text"
                                    value={form.image_url}
                                    onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mô tả
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Trạng thái
                                </label>
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                                >
                                    <option value="active">Hoạt động</option>
                                    <option value="inactive">Ngừng hoạt động</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 rounded-lg bg-amber-900 text-white font-medium hover:bg-amber-800 disabled:opacity-60"
                                >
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