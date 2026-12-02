import { useEffect, useState } from "react";
import axios from "axios";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import ImageUploader from "../../components/ImageUploader";

export default function CategoryForm({ initialData = null, onSuccess, onCancel }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        setName(initialData?.name || "");
        setDescription(initialData?.description || "");
        setImageUrl(initialData?.image_url || "");
        setErrorMsg("");
    }, [initialData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (uploading) return;
        if (!name.trim()) {
            setErrorMsg("Vui lòng nhập tên danh mục");
            return;
        }

        const payload = {
            name: name.trim(),
            description: description.trim(),
            image_url: imageUrl || null,
        };

        try {
            setSubmitting(true);
            setErrorMsg("");

            const res = initialData?.id
                ? await axios.patch(`/api/manager/categories/${initialData.id}`, payload, {
                    withCredentials: true,
                })
                : await axios.post("/api/manager/categories", payload, {
                    withCredentials: true,
                });

            onSuccess?.(res.data);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Lưu danh mục thất bại");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">Tên danh mục *</label>
                <InputText
                    className="w-full"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Cà phê rang xay, Trà trái cây..."
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Ảnh danh mục</label>
                <ImageUploader
                    value={imageUrl ? [imageUrl] : []}
                    onChange={(urls) => setImageUrl(urls[0] || "")}
                    max={1}
                    folder="categories"
                    disabled={submitting}
                    onBusyChange={setUploading}
                />
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Mô tả</label>
                <InputTextarea
                    className="w-full"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </div>

            {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}

            <div className="flex justify-end gap-2 pt-2">
                {onCancel && (
                    <Button
                        type="button"
                        label="Hủy"
                        severity="secondary"
                        outlined
                        disabled={submitting || uploading}
                        onClick={onCancel}
                    />
                )}
                <Button
                    type="submit"
                    label={submitting ? "Đang lưu..." : initialData?.id ? "Cập nhật" : "Tạo mới"}
                    disabled={submitting || uploading}
                />
            </div>
        </form>
    );
}