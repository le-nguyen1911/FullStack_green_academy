import React, { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "primeicons/primeicons.css";
import styles from "../main/LayoutMain.module.css";
import { Breadcrumb } from "@primereact/ui/breadcrumb";
import { useBreadcrumb } from "../../hooks/UserContext.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { Carousel } from "@primereact/ui/carousel";
import logoImg from "../../assets/logo.png";
import brand1 from "../../assets/logobranchs/brand1.png";
import brand2 from "../../assets/logobranchs/brand2.png";
import brand3 from "../../assets/logobranchs/brand3.png";
import brand4 from "../../assets/logobranchs/brand4.png";
import brand5 from "../../assets/logobranchs/brand5.png";
import brand6 from "../../assets/logobranchs/brand6.png";
import brand7 from "../../assets/logobranchs/brand7.png";
import brand8 from "../../assets/logobranchs/brand8.png";
import brand9 from "../../assets/logobranchs/brand9.png";
import { Library } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "../../redux/slices/cartSlice";
import { useAuth } from "@/hooks/useAuth";


const LayoutMain = () => {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(true);
  const dispatch = useDispatch();
  const lastScroll = useRef(0);
  const [transparent, setTransparent] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const closeMenu = () => setMenuOpen(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === "/";
  const { breadcrumbs = [], setBreadcrumbs } = useBreadcrumb();

  const [searchKeyword, setSearchKeyword] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("q") || "";
  });
  const searchTimerRef = useRef(null);

  useEffect(() => {
    if (location.pathname === "/products") {
      const q = new URLSearchParams(location.search).get("q") || "";
      setSearchKeyword(q);
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const navigateWithQuery = (rawValue) => {
    const trimmed = rawValue.trim();
    if (location.pathname === "/products") {
      const next = new URLSearchParams(location.search);
      if (trimmed) {
        next.set("q", trimmed);
      } else {
        next.delete("q");
      }
      next.delete("page");
      const qs = next.toString();
      navigate(qs ? `/products?${qs}` : "/products");
    } else if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchKeyword(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      navigateWithQuery(value);
    }, 350);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      navigateWithQuery(searchKeyword);
      setSearchOpen(false);
    }
  };

  const handleSearchClick = () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    navigateWithQuery(searchKeyword);
    setSearchOpen(false);
  };

  const isTransparentHeader = isHomePage && transparent;
  const textColor = isTransparentHeader ? "#fff" : "#000";

  const brandImages = [
    { id: 1, image: brand1 },
    { id: 2, image: brand2 },
    { id: 3, image: brand3 },
    { id: 4, image: brand4 },
    { id: 5, image: brand5 },
    { id: 6, image: brand6 },
    { id: 6, image: brand7 },
    { id: 6, image: brand8 },
    { id: 6, image: brand9 },
  ];
  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);
  const brandTemplate = (brand) => {
    return (
      <div className="d-flex align-items-center justify-content-center px-4 py-3">
        <img
          src={brand.image}
          alt="Brand Logo"
          style={{
            maxHeight: "45px",
            width: "auto",
            objectFit: "contain",
            userSelect: "none",
            pointerEvents: "none",
            filter: "brightness(0)",
          }}
        />
      </div>
    );
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setTransparent(currentScroll < 600);
      setShowMenu(currentScroll <= lastScroll.current || currentScroll <= 100);
      lastScroll.current = currentScroll;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`${styles.header} ${showMenu ? styles.show : styles.hide}`}
        style={{
          backgroundColor: isTransparentHeader ? "transparent" : "#fff",
          transition: "all .3s ease",
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          zIndex: 1000,
          boxShadow: isTransparentHeader
            ? "none"
            : "0 2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <nav
          className="container-fluid py-3"
          style={{
            backgroundColor: isTransparentHeader ? "transparent" : "#fff",
            borderBottom: isTransparentHeader ? "none" : "1px solid #dee2e6",
            transition: "all .3s ease",
          }}
        >
          <div className="container">
            {/* Desktop Menu */}
            <div className="row align-items-center d-none d-lg-flex">
              <div className="col-4">
                <ul className="nav gap-4 fw-semibold">
                  {["introduce", "products", "news", "contact"].map(
                    (path, idx) => {
                      const labels = [
                        "GIỚI THIỆU",
                        "SẢN PHẨM",
                        "TIN TỨC",
                        "LIÊN HỆ",
                      ];
                      return (
                        <li key={path}>
                          <Link
                            to={`/${path}`}
                            className="nav-link p-0"
                            style={{ color: textColor }}
                          >
                            {labels[idx]}
                          </Link>
                        </li>
                      );
                    },
                  )}
                </ul>
              </div>

              {/* Logo */}
              <div className="col-4 text-center">
                <Link to="/">
                  <img
                    src={logoImg}
                    className="img-fluid"
                    style={{
                      width: "170px",
                      filter: isTransparentHeader
                        ? "brightness(0) invert(1)"
                        : "none",
                      transition: "filter 0.3s ease",
                    }}
                    alt="Logo"
                  />
                </Link>
              </div>

              {/* Right Actions */}
              <div className="col-4">
                <div className="d-flex justify-content-end align-items-center gap-4">
                  <div
                    className="d-flex align-items-center"
                    style={{ borderBottom: `1px solid ${textColor}` }}
                  >
                    <input
                      type="text"
                      placeholder="Tìm kiếm"
                      value={searchKeyword}
                      onChange={handleSearchChange}
                      onKeyDown={handleSearchKeyDown}
                      className="border-0 shadow-none"
                      style={{
                        background: "transparent",
                        color: textColor,
                        outline: "none",
                      }}
                    />
                    {searchKeyword && (
                      <i
                        className="pi pi-times ms-1 cursor-pointer"
                        style={{ color: textColor, fontSize: "12px", cursor: "pointer" }}
                        onClick={() => {
                          setSearchKeyword("");
                          if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
                          if (location.pathname === "/products") navigateWithQuery("");
                        }}
                      ></i>
                    )}
                    <i
                      className="pi pi-search ms-2"
                      style={{ color: textColor, cursor: "pointer" }}
                      onClick={handleSearchClick}
                    ></i>
                  </div>

                  <Link to="/wishlist" style={{ color: textColor }}>
                    <i className="pi pi-heart fs-5"></i>
                  </Link>
                  <Link to="/account" style={{ color: textColor }}>
                    <i className="pi pi-user fs-5"></i>
                  </Link>

                  <Link to="/cart">
                    <span
                      className="relative inline-flex"
                      style={{ color: textColor }}
                    >
                      <i className="pi pi-shopping-cart text-xl!"></i>

                      {totalQuantity > 0 && (
                        <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full flex items-center justify-center bg-warning text-dark text-xs font-bold">
                          {totalQuantity > 99 ? "99+" : totalQuantity}
                        </span>
                      )}
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Header Top */}
            <div className="d-flex d-lg-none align-items-center justify-content-between py-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  setSearchOpen(false);
                }}
                className="btn border-0 d-flex h-10 w-10 align-items-center justify-content-center rounded p-0"
                style={{ color: textColor }}
              >
                <i className={`pi ${menuOpen ? "pi-times" : "pi-bars"} fs-4`} />
              </button>

              <Link
                to="/"
                onClick={() => {
                  closeMenu();
                  setSearchOpen(false);
                }}
              >
                <img
                  src={logoImg}
                  className="img-fluid"
                  style={{
                    width: "130px",
                    filter: isTransparentHeader
                      ? "brightness(0) invert(1)"
                      : "none",
                    transition: "filter 0.3s ease",
                  }}
                  alt="Logo"
                />
              </Link>

              <Link
                to="/cart"
                className="position-relative text-decoration-none d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px", color: textColor }}
              >
                <i className="pi pi-shopping-cart fs-5" />
                {totalQuantity > 0 && (
                  <span
                    className="position-absolute top-25 start-75 translate-middle badge rounded-pill bg-warning text-dark"
                    style={{ fontSize: "10px" }}
                  >
                    {totalQuantity > 99 ? "99+" : totalQuantity}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile Dropdown Menu */}
            {menuOpen && (
              <div className="d-lg-none border-top mt-2 pt-3 pb-2 bg-white shadow-sm rounded px-2">
                <ul className="nav flex-column gap-2 fw-semibold">
                  {[
                    { to: "/gioi-thieu", label: "GIỚI THIỆU" },
                    { to: "/products", label: "SẢN PHẨM" },
                    { to: "/tin-tuc", label: "TIN TỨC" },
                    { to: "/lien-he", label: "LIÊN HỆ" },
                  ].map((item, index, arr) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={closeMenu}
                        className={`nav-link text-dark py-2 ${index !== arr.length - 1 ? "border-bottom" : ""}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </nav>

        {/* POPUP TÌM KIẾM CHO MOBILE */}
        {searchOpen && (
          <div className="d-lg-none bg-white border-bottom shadow-sm p-3 position-relative animate__animated animate__fadeIn">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-bold fs-5 mx-auto">Tìm kiếm sản phẩm</span>
              <button
                onClick={() => setSearchOpen(false)}
                className="btn btn-light border-0 p-2 rounded-circle"
                style={{ width: "35px", height: "35px" }}
              >
                <i className="pi pi-times"></i>
              </button>
            </div>

            <div className="input-group border rounded px-2 py-1 mb-2 bg-light align-items-center">
              <input
                type="text"
                placeholder="Nhập tìm kiếm..."
                value={searchKeyword}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                className="form-control border-0 shadow-none bg-transparent"
              />
              <i
                className="pi pi-search text-muted me-2"
                style={{ cursor: "pointer" }}
                onClick={handleSearchClick}
              ></i>
            </div>

            <div
              className="d-flex align-items-center gap-2 text-muted"
              style={{ fontSize: "14px" }}
            >
              <span className="text-dark fw-semibold">Sản phẩm bán chạy</span>
              <Link
                to="/products"
                onClick={() => setSearchOpen(false)}
                className="text-decoration-underline text-primary"
              >
                Cà phê
              </Link>
              <Link
                to="/products"
                onClick={() => setSearchOpen(false)}
                className="text-decoration-underline text-primary"
              >
                Nguyên chất
              </Link>
              <Link
                to="/products"
                onClick={() => setSearchOpen(false)}
                className="text-decoration-underline text-primary"
              >
                Rang xay
              </Link>
            </div>
          </div>
        )}
      </header>

      {!isHomePage && <main style={{ height: "90px" }} />}

      {!isHomePage && (
        <div
          className="breadcrumb-container d-block d-lg-none"
          style={{ margin: "10px 0" }}
        >
          <div className="container">
            <Breadcrumb.Root>
              <Breadcrumb.List>
                <Breadcrumb.Item>
                  <Link to="/" className="p-menuitem-link">
                    <span className="pi pi-home"></span>
                  </Link>
                </Breadcrumb.Item>

                {breadcrumbs.map((item, index) => (
                  <React.Fragment key={`${item.url}-${index}`}>
                    <Breadcrumb.Separator />

                    <Breadcrumb.Item>
                      <Link to={item.url || "#"} className="p-menuitem-link">
                        <span className="p-menuitem-text">{item.label}</span>
                      </Link>
                    </Breadcrumb.Item>
                  </React.Fragment>
                ))}
              </Breadcrumb.List>
            </Breadcrumb.Root>
          </div>
        </div>
      )}

      <Outlet context={{ setBreadcrumbs }} />

      <footer
        className="text-white position-relative w-100"
        style={{
          background:
            "linear-gradient(rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.85)), url('https://chapelyard.co.uk/wp-content/uploads/2025/02/cafe-dereham.png') center/cover no-repeat",
          margin: 0,
          paddingBottom: "20px",
        }}
      >
        <div
          className="py-4 border-bottom border-secondary border-opacity-25"
          style={{ backgroundColor: "#e9e3dc" }}
        >
          <div className="container">
            <Carousel.Root align="start" loop slidesPerPage={5}>
              <Carousel.Content>
                {brandImages.map((brand, index) => (
                  <Carousel.Item key={`${brand.id}-${index}`}>
                    {brandTemplate(brand)}
                  </Carousel.Item>
                ))}
              </Carousel.Content>
            </Carousel.Root>
          </div>
        </div>

        <div className="footer pt-5 pb-3 container">
          <div className="footer-content row d-flex justify-content-between align-items-start border-bottom pb-4">
            <div className="footer-col about col-lg-3 col-md-12 mb-4 mb-lg-0 text-center text-lg-start">
              <img
                src={logoImg}
                className="logo mb-3"
                style={{
                  width: "160px",
                  height: "auto",
                  filter: "brightness(0) invert(1)",
                }}
                alt="Footer Logo"
              />
              <p
                className="mt-2 text-light opacity-75"
                style={{ fontSize: "14px", lineHeight: "1.6" }}
              >
                Cà phê nguyên chất được chế biến 100% nguyên chất, không pha
                trộn với bất kỳ loại hạt cà phê nào khác.
              </p>
            </div>

            <div className="footer-col col-lg-2 col-md-4 col-6 mb-4 mb-lg-0">
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  letterSpacing: "0.8px",
                  marginBottom: "16px",
                }}
              >
                DANH MỤC
              </h3>
              <ul
                className="list-unstyled opacity-75"
                style={{ fontSize: "14px", lineHeight: "2" }}
              >
                {[
                  { label: "Trang chủ", path: "/" },
                  { label: "Giới thiệu", path: "/introduce" },
                  { label: "Sản phẩm", path: "/products" },
                  { label: "Tin tức", path: "/news" },
                  { label: "Liên hệ", path: "/contact" },
                ].map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="text-white text-decoration-none"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col col-lg-2 col-md-4 col-6 mb-4 mb-lg-0">
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  letterSpacing: "0.8px",
                  marginBottom: "16px",
                }}
              >
                HỖ TRỢ
              </h3>
              <ul
                className="list-unstyled opacity-75"
                style={{ fontSize: "14px", lineHeight: "2" }}
              >
                {[
                  "Câu hỏi thường gặp",
                  "Dịch vụ khách hàng",
                  "Vị trí cửa hàng",
                  "Sản phẩm bán chạy",
                  "Manufactures",
                ].map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>

            <div className="footer-col col-lg-2 col-md-4 col-12 mb-4 mb-lg-0">
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  letterSpacing: "0.8px",
                  marginBottom: "16px",
                }}
              >
                CHÍNH SÁCH
              </h3>
              <ul
                className="list-unstyled opacity-75"
                style={{ fontSize: "14px", lineHeight: "2" }}
              >
                {[
                  "Chính sách bảo mật",
                  "Chính sách giao hàng",
                  "Chính sách đổi trả",
                  "Chính sách bảo hành",
                  "Điều khoản & điều kiện",
                ].map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>

            {/* Cột Đăng ký nhận tin */}
            <div className="footer-col subscribe col-lg-3 col-md-12 mb-4 mb-lg-0 text-center text-lg-start">
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  letterSpacing: "0.8px",
                  marginBottom: "16px",
                }}
              >
                ĐĂNG KÝ NHẬN TIN TỨC
              </h3>
              <p
                className="opacity-75"
                style={{ fontSize: "14px", lineHeight: "1.5" }}
              >
                Đăng ký ngay để nhận các tin tức khuyến mãi mới nhất.
              </p>
              <div className="newsletter input-group mb-3">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Nhập email"
                  style={{ fontSize: "14px" }}
                />
                <button className="btn btn-dark" style={{ fontSize: "14px" }}>
                  ĐĂNG KÝ
                </button>
              </div>
              <div className="social d-flex gap-3 justify-content-center justify-content-lg-start mt-3">
                <a
                  href="#"
                  className="text-white text-decoration-none bg-dark border border-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "36px", height: "36px" }}
                >
                  <FontAwesomeIcon icon={faFacebookF} />
                </a>
                <a
                  href="#"
                  className="text-white text-decoration-none bg-dark border border-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "36px", height: "36px" }}
                >
                  <FontAwesomeIcon icon={faInstagram} />
                </a>
                <a
                  href="#"
                  className="text-white text-decoration-none bg-dark border border-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "36px", height: "36px" }}
                >
                  <FontAwesomeIcon icon={faYoutube} />
                </a>
              </div>
            </div>
          </div>

          <div
            className="copyright d-flex justify-content-center pt-3 text-light opacity-50"
            style={{ fontSize: "13px" }}
          >
            © Đồ Án FullStack_green_academy
          </div>
        </div>
      </footer>

      {/* Thanh điều hướng dưới cùng cho mobile */}
      <div
        className="d-block d-lg-none position-fixed bottom-0 start-0 w-100 bg-white border-top py-2 px-2 shadow"
        style={{ zIndex: 1050 }}
      >
        <div className="row text-center m-0">
          <div className="col p-0">
            <Link
              to="/"
              onClick={() => setSearchOpen(false)}
              className="text-dark text-decoration-none d-flex flex-column align-items-center"
            >
              <i className="pi pi-home fs-5"></i>
              <span style={{ fontSize: "11px" }} className="mt-1">
                Trang chủ
              </span>
            </Link>
          </div>
          <div className="col p-0">
            <button
              onClick={() => {
                setSearchOpen(!searchOpen);
                setMenuOpen(false);
              }}
              className="btn border-0 bg-transparent text-dark w-100 p-0 d-flex flex-column align-items-center"
            >
              <i className="pi pi-search fs-5"></i>
              <span style={{ fontSize: "11px" }} className="mt-1">
                Tìm kiếm
              </span>
            </button>
          </div>
          <div className="col p-0">
            <Link
              to="/products"
              onClick={() => setSearchOpen(false)}
              className="text-dark text-decoration-none d-flex flex-column align-items-center"
            >
              <i className="pi pi-shopping-bag fs-5"></i>
              <span style={{ fontSize: "11px" }} className="mt-1">
                Sản phẩm
              </span>
            </Link>
          </div>
          <div className="col p-0">
            <Link
              to="/account"
              onClick={() => setSearchOpen(false)}
              className="text-dark text-decoration-none d-flex flex-column align-items-center"
            >
              <i className="pi pi-user fs-5"></i>
              <span style={{ fontSize: "11px" }} className="mt-1">
                Tài khoản
              </span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default LayoutMain;
