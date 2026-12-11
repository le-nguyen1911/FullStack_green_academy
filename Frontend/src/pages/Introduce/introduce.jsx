import React from "react";
import styles from "./Introduce.module.css";

const Introduce = () => {
  return (
    <div className="container mt-4 mt-md-5">
      <div className="row align-items-center gy-4">
        <div className="col-12 col-md-5 col-lg-4">
          <h2>SỰ VƯỢT TRỘI</h2>

          <p>
            Chúng tôi là điểm đến lý tưởng cho những người yêu cà phê, văn võ
            và nhiều sản phẩm khác. Với cam kết mang đến sự đa dạng và chất
            lượng, cửa hàng của chúng tôi không chỉ là nơi để thưởng thức hương
            vị đặc biệt của cà phê mà còn là điểm đến lý tưởng cho những người
            đam mê văn chương và sự sáng tạo.
          </p>

          <p className="mb-0">
            Chúng tôi tự hào mang đến cho bạn những sản phẩm cà phê chất lượng
            cao, được chăm sóc từ nguồn nguyên liệu tốt nhất trên thế giới. Sự
            kết hợp hoàn hảo giữa truyền thống và sáng tạo để tạo ra những trải
            nghiệm cà phê độc đáo và vượt trội.
          </p>
        </div>

        <div className="col-12 col-md-7 col-lg-8">
          <img
            className={`${styles.imgBox} img-fluid`}
            src="https://cafengon.monamedia.net/wp-content/uploads/2025/01/about2.png"
            alt="Sự vượt trội"
            style={{ width: "100%", borderRadius: "8px", objectFit: "cover" }}
          />
        </div>
      </div>

      <div className="my-5">
        <h2>DỊCH VỤ TẬN TÂM</h2>
        <div className="row g-3 mt-2">
          <div className="col-12 col-sm-6 col-lg-3">
            <div
              className="h-100"
              style={{
                border: "1px solid #c4c4c4",
                borderRadius: "5px",
                padding: "10px",
              }}
            >
              <div className="d-flex align-items-center m-2">
                <img
                  src="https://cafengon.monamedia.net/wp-content/uploads/2025/01/ship-about.png.webp"
                  width={50}
                  alt="Miễn Phí Ship"
                  className="me-3 flex-shrink-0"
                />
                <div>
                  <h6 className="mb-1">Miễn Phí Ship</h6>
                  <span className="small text-muted">Cho đơn hàng trên 3tr</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div
              className="h-100"
              style={{
                border: "1px solid #c4c4c4",
                borderRadius: "5px",
                padding: "10px",
              }}
            >
              <div className="d-flex align-items-center m-2">
                <img
                  src="https://cafengon.monamedia.net/wp-content/uploads/2023/05/icon3-product-detail.png.webp"
                  width={50}
                  alt="Hoàn trả nhanh chóng"
                  className="me-3 flex-shrink-0"
                />
                <div>
                  <h6 className="mb-1">Hoàn trả nhanh chóng</h6>
                  <span className="small text-muted">Trong vòng 3 ngày</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div
              className="h-100"
              style={{
                border: "1px solid #c4c4c4",
                borderRadius: "5px",
                padding: "10px",
              }}
            >
              <div className="d-flex align-items-center m-2">
                <img
                  src="https://cafengon.monamedia.net/wp-content/uploads/2023/05/icon1-product-detail.png.webp"
                  width={50}
                  alt="Thanh toán an toàn"
                  className="me-3 flex-shrink-0"
                />
                <div>
                  <h6 className="mb-1">Thanh toán an toàn</h6>
                  <span className="small text-muted">Nhanh chóng và tiện lợi</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div
              className="h-100"
              style={{
                border: "1px solid #c4c4c4",
                borderRadius: "5px",
                padding: "10px",
              }}
            >
              <div className="d-flex align-items-center m-2">
                <img
                  src="https://cafengon.monamedia.net/wp-content/uploads/2023/05/icon2-product-detail.png.webp"
                  width={50}
                  alt="Ưu đãi lớn"
                  className="me-3 flex-shrink-0"
                />
                <div>
                  <h6 className="mb-1">Ưu đãi lớn</h6>
                  <span className="small text-muted">Khuyến mãi hàng tuần</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row my-5 gy-4 align-items-center">
        <div className="col-12">
          <h2 className="mb-0">LIÊN HỆ</h2>
        </div>

        <div className="col-12 col-md-5 col-lg-4">
          <div className="mb-4">
            <h5>ĐỊA CHỈ</h5>
            <span>1073/23 CMT8, P.7, Q.Tân Bình, TP.HCM</span>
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
            <span>(+84) 0123-456-789</span>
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
            <h5>GIỜ MỞ CỬA</h5>
            <span className="d-block">Thứ 2 - Thứ 7: 08:00 - 21:00</span>
            <span className="d-block">Chủ nhật: 08:00 - 19:00</span>
          </div>
        </div>

        <div className="col-12 col-md-7 col-lg-8">
          <img
            className={`${styles.imgBox} img-fluid`}
            src="https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/blog19.jpg"
            alt="Liên hệ"
            style={{ width: "100%", borderRadius: "16px", objectFit: "cover" }}
          />
        </div>
      </div>
    </div>
  );
};

export default Introduce;