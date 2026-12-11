import React, { useState } from "react";

const Contact = () => {
    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        email: "",
        message: "",
    });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Gửi liên hệ:", formData);
        setSubmitted(true);
        setFormData({
            fullName: "",
            phone: "",
            email: "",
            message: "",
        });
    };

    return (
        <div className="container-fluid px-0 mt-4 mt-md-5">
            <div className="container my-4 my-md-5">
                <div className="row gy-5 gy-md-4 align-items-start">
                    <div className="col-12 col-md-5 col-lg-4">
                        <h2 className="mb-4">THÔNG TIN</h2>

                        <div className="mb-4">
                            <h5>ĐỊA CHỈ</h5>
                            <span>1073/23 Cách Mạng Tháng 8, P.7, Q.Tân Bình, TP.HCM</span>
                            <div
                                className="mt-3"
                                style={{
                                    width: "100%",
                                    maxWidth: "280px",
                                    height: "1px",
                                    backgroundColor: "#b5b5b8",
                                    borderRadius: "99px",
                                }}
                            />
                        </div>

                        <div className="mb-4">
                            <h5>HOTLINE</h5>
                            <span>(+84) 0313-728-397</span>
                            <div
                                className="mt-3"
                                style={{
                                    width: "100%",
                                    maxWidth: "280px",
                                    height: "1px",
                                    backgroundColor: "#b5b5b8",
                                    borderRadius: "99px",
                                }}
                            />
                        </div>

                        <div className="mb-4">
                            <h5>EMAIL</h5>
                            <span>info@themona.global</span>
                            <div
                                className="mt-3"
                                style={{
                                    width: "100%",
                                    maxWidth: "280px",
                                    height: "1px",
                                    backgroundColor: "#b5b5b8",
                                    borderRadius: "99px",
                                }}
                            />
                        </div>

                        <div>
                            <h5>GIỜ LÀM VIỆC</h5>
                            <span className="d-block">
                                08:00 - 22:00 (Thứ 2 - chủ nhật)
                            </span>
                        </div>
                    </div>

                    <div className="col-12 col-md-7 col-lg-8">
                        <h2 className="mb-4">LIÊN HỆ</h2>

                        {submitted && (
                            <div
                                className="alert alert-success alert-dismissible fade show"
                                role="alert"
                            >
                                Cảm ơn bạn đã liên hệ! Tin nhắn của bạn đã được ghi nhận.
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSubmitted(false)}
                                    aria-label="Close"
                                />
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3 mb-3">
                                <div className="col-12 col-lg-4">
                                    <input
                                        type="text"
                                        name="fullName"
                                        className="form-control py-2 px-3"
                                        placeholder="Họ tên*"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-lg-4">
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-control py-2 px-3"
                                        placeholder="Số điện thoại*"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-lg-4">
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control py-2 px-3"
                                        placeholder="Email*"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <textarea
                                    name="message"
                                    rows={5}
                                    className="form-control py-2 px-3"
                                    placeholder="Nội dung"
                                    value={formData.message}
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn px-4 py-2 text-white w-100 w-sm-auto"
                                style={{
                                    backgroundColor: "#5c2f0c",
                                    borderRadius: "4px",
                                    border: "none",
                                }}
                            >
                                GỬI LIÊN HỆ
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <div className="w-100 mt-4">
                <iframe
                    title="Bản đồ địa chỉ liên hệ"
                    src="https://www.google.com/maps?q=1073/23+C%C3%A1ch+M%E1%BA%A1ng+Th%C3%A1ng+8,+Ph%C6%B0%E1%BB%9Dng+7,+T%C3%A2n+B%C3%ACnh,+Th%C3%A0nh+ph%E1%BB%91+H%E1%BB%93+Ch%C3%AD+Minh&output=embed"
                    className="w-100 d-block border-0"
                    style={{ height: "380px" }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                />
            </div>
        </div>
    );
};

export default Contact;