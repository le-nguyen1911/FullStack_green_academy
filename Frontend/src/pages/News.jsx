import React, { useState, useEffect } from "react";

const CATEGORIES = [
    "Tất cả",
    "Pha chế",
    "Kiến thức hạt",
    "Bảo quản",
    "Phong cách sống",
];

const BLOG_POSTS = [
    {
        id: 1,
        title: "Cách pha cà phê phin truyền thống đậm đà chuẩn vị quán",
        category: "Pha chế",
        date: "15/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog1.jpg",
        excerpt:
            "Khám phá tỷ lệ nước, nhiệt độ và cách ủ cà phê giúp tách cà phê phin giữ trọn hương thơm nồng nàn và vị hậu ngọt sâu.",
        content:
            "Để có một ly cà phê phin ngon, bạn nên chọn hạt rang vừa tới, xay ở độ mịn trung bình. Tráng phin bằng nước sôi, cho khoảng 20–25g cà phê, lắc nhẹ cho phẳng mặt rồi rót khoảng 30ml nước nóng (92–96°C) để ủ trong 2–3 phút trước khi châm thêm nước.",
    },
    {
        id: 2,
        title: "Phân biệt Arabica và Robusta: Chọn loại hạt nào cho gu của bạn?",
        category: "Kiến thức hạt",
        date: "14/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog2.jpg",
        excerpt:
            "Arabica thanh chua nhẹ nhàng, hương hoa quả; Robusta đậm đà, hàm lượng caffeine cao. Cùng tìm hiểu cách phối trộn hài hòa.",
        content:
            "Arabica thường trồng ở vùng cao như Đà Lạt, mang lại vị chua thanh và hương thơm tinh tế. Robusta nổi bật với độ đậm, lớp crema dày và vị đắng mạnh mẽ. Nhiều quán phối trộn theo tỷ lệ 70/30 hoặc 60/40 để tạo sự cân bằng.",
    },
    {
        id: 3,
        title: "Bí quyết bảo quản cà phê hạt và cà phê bột không bị bay hương",
        category: "Bảo quản",
        date: "12/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog3.jpg",
        excerpt:
            "Ánh sáng, độ ẩm và không khí là ba tác nhân khiến cà phê nhanh mất mùi. Lưu ý đơn giản giúp giữ chất lượng hạt lâu hơn.",
        content:
            "Nên đựng cà phê trong hũ kín khí, tối màu hoặc túi có van một chiều, đặt ở nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và tránh để gần gia vị có mùi mạnh. Hạn chế xay sẵn quá nhiều nếu chưa dùng ngay.",
    },
    {
        id: 4,
        title: "Thưởng thức cà phê sáng và đọc sách: Góc thư giãn chậm rãi",
        category: "Phong cách sống",
        date: "10/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog5.jpg",
        excerpt:
            "Một tách cà phê ấm áp bên trang sách yêu thích giúp khởi đầu ngày mới nhẹ nhàng và tăng khả năng tập trung.",
        content:
            "Dành ra 15–20 phút mỗi buổi sáng không màn hình điện thoại, nhâm nhi từng ngụm cà phê ấm và đọc vài trang sách sẽ giúp tinh thần thư thái hơn trước khi bước vào nhịp làm việc bận rộn.",
    },
    {
        id: 5,
        title: "Cold Brew là gì? Hướng dẫn ủ cà phê lạnh mượt mà tại nhà",
        category: "Pha chế",
        date: "08/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog6.jpg",
        excerpt:
            "Phương pháp ngâm ủ cà phê bằng nước lạnh trong 12–16 tiếng giúp giảm độ chua gắt, mang lại vị ngọt thanh dễ uống.",
        content:
            "Dùng cà phê xay thô theo tỷ lệ 1 phần cà phê : 8 phần nước lọc ở nhiệt độ phòng. Khuấy đều, đậy kín và đặt vào ngăn mát tủ lạnh từ 12 đến 16 giờ, sau đó lọc qua giấy lọc hoặc rây mịn để thưởng thức cùng đá.",
    },
    {
        id: 6,
        title: "Tìm hiểu các cấp độ rang cà phê: Light, Medium và Dark Roast",
        category: "Kiến thức hạt",
        date: "06/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog7.jpg",
        excerpt:
            "Thời gian và nhiệt độ rang quyết định trực tiếp đến màu sắc hạt, lớp dầu bề mặt và tầng hương vị trong từng tách cà phê.",
        content:
            "Rang nhạt (Light) giữ nguyên hương hoa quả và độ chua tự nhiên của vùng trồng. Rang vừa (Medium) cân bằng giữa vị ngọt caramel và hương thơm. Rang đậm (Dark) cho vị đắng rõ rệt, ít chua và hậu vị khói nhẹ.",
    },
    {
        id: 7,
        title: "Có nên cất cà phê vào tủ lạnh để giữ tươi lâu hơn không?",
        category: "Bảo quản",
        date: "05/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog8.jpg",
        excerpt:
            "Nhiều người có thói quen bỏ túi cà phê vào ngăn mát tủ lạnh, nhưng sự chênh lệch nhiệt độ có thể làm hạt hút ẩm.",
        content:
            "Ngăn mát tủ lạnh có độ ẩm cao và nhiều mùi thực phẩm khác, dễ làm hạt cà phê hấp thụ mùi lạ và bị đọng sương khi lấy ra ngoài. Tốt nhất chỉ nên bảo quản ở nhiệt độ phòng mát mẻ trong hộp kín khí chuyên dụng.",
    },
    {
        id: 8,
        title: "Cà phê Pour Over V60: Nghệ thuật kiểm soát dòng nước rót tay",
        category: "Pha chế",
        date: "03/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog9.jpg",
        excerpt:
            "Chỉ với phễu lọc V60, giấy lọc và ấm cổ ngỗng, bạn có thể chiết xuất trọn vẹn những nốt hương tinh tế nhất của hạt Arabica.",
        content:
            "Tráng giấy lọc bằng nước nóng để khử mùi giấy và làm ấm bình. Cho 15g cà phê xay vừa, rót 30ml nước ủ trong 30 giây (blooming), sau đó rót xoắn ốc đều tay từ tâm ra ngoài cho đủ 225ml nước trong khoảng 2 phút 30 giây.",
    },
    {
        id: 9,
        title: "Khám phá vùng nguyên liệu cà phê Cầu Đất – Đà Lạt",
        category: "Kiến thức hạt",
        date: "01/01/2025",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog10.jpg",
        excerpt:
            "Độ cao trên 1.500m cùng khí hậu se lạnh quanh năm đã tạo nên những hạt Arabica Cầu Đất trứ danh của Việt Nam.",
        content:
            "Nhờ biên độ nhiệt ngày và đêm lớn, trái cà phê tại Cầu Đất chín chậm hơn, tích tụ nhiều đường và axit hữu cơ tự nhiên, tạo nên hương thơm hoa cỏ đặc trưng và hậu vị ngọt thanh kéo dài.",
    },
    {
        id: 10,
        title: "Gợi ý thiết kế góc pha cà phê tại nhà nhỏ gọn và ấm cúng",
        category: "Phong cách sống",
        date: "29/12/2024",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog15.jpg",
        excerpt:
            "Chỉ cần một góc kệ nhỏ gần cửa sổ cùng vài dụng cụ cơ bản, bạn đã có ngay trạm nạp năng lượng mỗi sáng.",
        content:
            "Bạn có thể bố trí một khay gỗ nhỏ đặt máy xay tay, phin hoặc bình pha, hũ đựng hạt và những chiếc ly gốm yêu thích. Ánh sáng tự nhiên buổi sáng sẽ biến góc nhỏ này thành nơi thư giãn lý tưởng.",
    },
    {
        id: 11,
        title: "Cà phê sữa đá Sài Gòn: Nét văn hóa bình dị trên từng góc phố",
        category: "Phong cách sống",
        date: "27/12/2024",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/image111_202506161728070970.jpg",
        excerpt:
            "Sự hòa quyện giữa vị đắng đậm của cà phê phin và vị béo ngọt của sữa đặc đã trở thành thức uống biểu tượng.",
        content:
            "Từ những quán cóc vỉa hè buổi sớm đến các không gian hiện đại, ly cà phê sữa đá luôn gắn liền với nhịp sống cởi mở, những câu chuyện trò thân tình và nguồn năng lượng bắt đầu ngày mới.",
    },
    {
        id: 12,
        title: "Cách vệ sinh phin và dụng cụ pha chế để cà phê không bị ám vị",
        category: "Bảo quản",
        date: "24/12/2024",
        image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/Moments-Hoi-An-1.jpg",
        excerpt:
            "Dầu cà phê bám lâu ngày trên lưới lọc dễ bị oxy hóa, gây mùi khét và làm giảm độ ngon của những lần pha sau.",
        content:
            "Sau mỗi lần pha, hãy đổ bỏ bã và rửa sạch phin bằng nước ấm ngay lập tức. Định kỳ mỗi tuần nên ngâm phin inox hoặc bình thủy tinh với nước ấm pha chút baking soda để loại bỏ hoàn toàn lớp dầu bám.",
    },
];

const POSTS_PER_PAGE = 10;

const News = () => {
    const [selectedCategory, setSelectedCategory] = useState("Tất cả");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [activePost, setActivePost] = useState(null);

    const filteredPosts = BLOG_POSTS.filter((post) => {
        const matchCategory =
            selectedCategory === "Tất cả" || post.category === selectedCategory;
        const matchKeyword =
            post.title.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
            post.excerpt.toLowerCase().includes(searchTerm.trim().toLowerCase());
        return matchCategory && matchKeyword;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredPosts.length / POSTS_PER_PAGE)
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(1);
        }
    }, [currentPage, totalPages]);

    const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
    const paginatedPosts = filteredPosts.slice(
        startIndex,
        startIndex + POSTS_PER_PAGE
    );

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
        setActivePost(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="container my-4 my-md-5">
            <div className="row gy-3 align-items-center justify-content-between mb-4">
                <div className="col-12 col-md-auto">
                    <h2 className="mb-0">TIN TỨC &amp; BLOG</h2>
                </div>

                <div className="col-12 col-md-5 col-lg-4">
                    <input
                        type="text"
                        className="form-control py-2 px-3"
                        placeholder="Tìm kiếm bài viết..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-4">
                {CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => {
                                setSelectedCategory(cat);
                                setCurrentPage(1);
                                setActivePost(null);
                            }}
                            className="btn btn-sm px-3 py-2"
                            style={{
                                backgroundColor: isActive ? "#5c2f0c" : "transparent",
                                color: isActive ? "#ffffff" : "#212529",
                                border: "1px solid #d4d4d8",
                                borderRadius: "4px",
                            }}
                        >
                            {cat}
                        </button>
                    );
                })}
            </div>

            {!activePost && (
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 small text-muted gap-2">
                    <span>
                        Trang <strong>{currentPage}</strong> / <strong>{totalPages}</strong>{" "}
                        ({POSTS_PER_PAGE} bài / trang)
                    </span>
                    <span>Tổng cộng: {filteredPosts.length} bài viết</span>
                </div>
            )}

            {activePost ? (
                <div className="border rounded p-3 p-md-4 bg-white">
                    <button
                        type="button"
                        className="btn btn-link px-0 mb-3 text-decoration-none"
                        style={{ color: "#5c2f0c" }}
                        onClick={() => setActivePost(null)}
                    >
                        &larr; Quay lại danh sách bài viết
                    </button>

                    <div className="mb-2 small text-muted">
                        {activePost.category} &bull; {activePost.date}
                    </div>
                    <h3 className="mb-3">{activePost.title}</h3>

                    {activePost.image && (
                        <img
                            src={activePost.image}
                            alt={activePost.title}
                            className="w-100 mb-4"
                            style={{
                                maxHeight: "420px",
                                objectFit: "cover",
                                borderRadius: "8px",
                            }}
                        />
                    )}

                    <p style={{ fontSize: "1rem" }}>{activePost.excerpt}</p>
                    <p className="mb-0">{activePost.content}</p>
                </div>
            ) : (
                <>
                    <div className="row g-4">
                        {paginatedPosts.length === 0 ? (
                            <div className="col-12">
                                <p className="text-muted py-4 mb-0">
                                    Không tìm thấy bài viết nào phù hợp.
                                </p>
                            </div>
                        ) : (
                            paginatedPosts.map((post) => (
                                <div key={post.id} className="col-12 col-sm-6 col-lg-4">
                                    <article
                                        className="h-100 d-flex flex-column"
                                        style={{
                                            border: "1px solid #e4e4e7",
                                            borderRadius: "8px",
                                            overflow: "hidden",
                                            backgroundColor: "#ffffff",
                                        }}
                                    >
                                        {post.image ? (
                                            <img
                                                src={post.image}
                                                alt={post.title}
                                                className="w-100"
                                                style={{
                                                    height: "200px",
                                                    objectFit: "cover",
                                                    cursor: "pointer",
                                                }}
                                                onClick={() => setActivePost(post)}
                                            />
                                        ) : (
                                            <div
                                                className="w-100 d-flex align-items-center justify-content-center text-muted small"
                                                style={{
                                                    height: "200px",
                                                    backgroundColor: "#f4f4f5",
                                                    cursor: "pointer",
                                                }}
                                                onClick={() => setActivePost(post)}
                                            >
                                                Ảnh bài viết #{post.id}
                                            </div>
                                        )}

                                        <div className="p-3 d-flex flex-column flex-grow-1">
                                            <div className="small text-muted mb-2">
                                                {post.category} &bull; {post.date}
                                            </div>

                                            <h5
                                                className="mb-2"
                                                style={{ cursor: "pointer", lineHeight: 1.4 }}
                                                onClick={() => setActivePost(post)}
                                            >
                                                {post.title}
                                            </h5>

                                            <p
                                                className="text-muted mb-3 flex-grow-1"
                                                style={{ fontSize: "0.95rem" }}
                                            >
                                                {post.excerpt}
                                            </p>

                                            <div>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm px-3 py-2 text-white"
                                                    style={{
                                                        backgroundColor: "#5c2f0c",
                                                        borderRadius: "4px",
                                                        border: "none",
                                                    }}
                                                    onClick={() => setActivePost(post)}
                                                >
                                                    Đọc tiếp
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            ))
                        )}
                    </div>

                    {totalPages > 1 && (
                        <nav
                            aria-label="Phân trang bài viết"
                            className="mt-5 d-flex justify-content-center"
                        >
                            <ul className="pagination flex-wrap justify-content-center gap-1 mb-0">
                                <li
                                    className={`page-item ${currentPage === 1 ? "disabled" : ""
                                        }`}
                                >
                                    <button
                                        type="button"
                                        className="page-link"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        style={{ color: "#5c2f0c" }}
                                    >
                                        &laquo; Trước
                                    </button>
                                </li>

                                {Array.from({ length: totalPages }, (_, idx) => {
                                    const pageNumber = idx + 1;
                                    const isCurrent = currentPage === pageNumber;
                                    return (
                                        <li key={pageNumber} className="page-item">
                                            <button
                                                type="button"
                                                className="page-link"
                                                onClick={() => handlePageChange(pageNumber)}
                                                style={{
                                                    backgroundColor: isCurrent ? "#5c2f0c" : "#ffffff",
                                                    color: isCurrent ? "#ffffff" : "#212529",
                                                    borderColor: isCurrent ? "#5c2f0c" : "#dee2e6",
                                                    minWidth: "38px",
                                                }}
                                            >
                                                {pageNumber}
                                            </button>
                                        </li>
                                    );
                                })}

                                <li
                                    className={`page-item ${currentPage === totalPages ? "disabled" : ""
                                        }`}
                                >
                                    <button
                                        type="button"
                                        className="page-link"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        style={{ color: "#5c2f0c" }}
                                    >
                                        Sau &raquo;
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
};

export default News;