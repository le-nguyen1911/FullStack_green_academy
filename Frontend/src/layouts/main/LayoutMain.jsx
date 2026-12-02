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
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "../../redux/slices/cartSlice";
import { useAuth } from "@/hooks/useAuth";

const NAV_ITEMS = [
  { path: "/introduce", label: "GIỚI THIỆU" },
  { path: "/products", label: "SẢN PHẨM" },
  { path: "/news", label: "TIN TỨC" },
  { path: "/contact", label: "LIÊN HỆ" },
];

const BRAND_IMAGES = [
  { id: 1, image: brand1 },
  { id: 2, image: brand2 },
  { id: 3, image: brand3 },
  { id: 4, image: brand4 },
  { id: 5, image: brand5 },
  { id: 6, image: brand6 },
  { id: 7, image: brand7 },
  { id: 8, image: brand8 },
  { id: 9, image: brand9 },
];

const useIsMobile = (breakpoint = 768) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const handleChange = () => setIsMobile(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [breakpoint]);

  return isMobile;
};

const LayoutMain = () => {
  const isMobile = useIsMobile(768);
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastScroll = useRef(0);
  const [transparent, setTransparent] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [brandPage, setBrandPage] = useState(0);
  const totalQuantity = useSelector((state) => state.cart.totalQuantity || 0);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const { breadcrumbs = [], setBreadcrumbs } = useBreadcrumb();

  const closeMenu = () => setMenuOpen(false);
  const formattedQuantity = totalQuantity > 99 ? "99+" : totalQuantity;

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

  const brandSlidesPerPage = isMobile ? 4 : 5;
  const totalBrandPages = Math.max(
    1,
    Math.ceil(BRAND_IMAGES.length / brandSlidesPerPage),
  );

  const brandDragState = useRef({ active: false, startX: 0 });

  useEffect(() => {
    if (brandPage >= totalBrandPages) {
      setBrandPage(0);
    }
  }, [brandPage, totalBrandPages]);

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setTransparent(currentScroll < 600);
      setShowMenu(currentScroll <= lastScroll.current || currentScroll <= 100);
      lastScroll.current = currentScroll;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    navigate(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products",
    );
  };

  const handleBrandMouseDown = (e) => {
    brandDragState.current = { active: true, startX: e.clientX };
  };

  const handleBrandMouseUpOrLeave = (e) => {
    if (!brandDragState.current.active) return;
    const diffX = e.clientX - brandDragState.current.startX;
    brandDragState.current.active = false;

    if (diffX < -35) {
      setBrandPage((prev) => (prev + 1) % totalBrandPages);
    } else if (diffX > 35) {
      setBrandPage((prev) => (prev - 1 + totalBrandPages) % totalBrandPages);
    }
  };

  const brandTemplate = (brand) => (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{
        padding: isMobile ? "8px 6px" : "12px 16px",
        height: "100%",
      }}
    >
      <img
        src={brand.image}
        alt={`Brand ${brand.id}`}
        style={{
          maxHeight: isMobile ? "34px" : "45px",
          maxWidth: "100%",
          width: "auto",
          objectFit: "contain",
          userSelect: "none",
          pointerEvents: "none",
          filter: "brightness(0)",
        }}
      />
    </div>
  );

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
          className="container-fluid py-2 py-lg-3"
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
                <ul className="nav gap-4 fw-semibold mb-0">
                  {NAV_ITEMS.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          className="nav-link p-0 text-nowrap"
                          style={{
                            color: textColor,
                            textDecoration: isActive ? "underline" : "none",
                            textUnderlineOffset: "6px",
                          }}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Logo */}
              <div className="col-4 text-center">
                <Link to="/" className="d-inline-block">
                  <img
                    src={logoImg}
                    className="img-fluid"
                    style={{
                      width: "160px",
                      maxHeight: "56px",
                      objectFit: "contain",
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
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSearchClick();
                    }}
                    className="d-flex align-items-center pb-1"
                    style={{
                      borderBottom: `1px solid ${textColor}`,
                      width: "180px",
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Tìm kiếm"
                      value={searchKeyword}
                      onChange={handleSearchChange}
                      onKeyDown={handleSearchKeyDown}
                      className="border-0 shadow-none w-100"
                      style={{
                        background: "transparent",
                        color: textColor,
                        outline: "none",
                        fontSize: "14px",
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
                    <button
                      type="submit"
                      aria-label="Tìm kiếm"
                      className="btn p-0 border-0 bg-transparent d-flex align-items-center"
                      style={{ color: textColor }}
                    >
                      <i className="pi pi-search ms-2"></i>
                    </button>
                  </form>

                  <Link
                    to="/wishlist"
                    aria-label="Yêu thích"
                    className="d-inline-flex align-items-center"
                    style={{ color: textColor }}
                  >
                    <i className="pi pi-heart fs-5"></i>
                  </Link>

                  <Link
                    to="/account"
                    aria-label="Tài khoản"
                    className="d-inline-flex align-items-center"
                    style={{ color: textColor }}
                  >
                    <i className="pi pi-user fs-5"></i>
                  </Link>

                  <Link
                    to="/cart"
                    aria-label="Giỏ hàng"
                    className="position-relative d-inline-flex align-items-center text-decoration-none"
                    style={{ color: textColor }}
                  >
                    <i className="pi pi-shopping-cart fs-5"></i>
                    {totalQuantity > 0 && (
                      <span
                        className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark fw-bold"
                        style={{ fontSize: "10px" }}
                      >
                        {formattedQuantity}
                      </span>
                    )}
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Header Top */}
            <div className="d-flex d-lg-none align-items-center justify-content-between py-1">
              <button
                type="button"
                aria-label="Menu"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  setSearchOpen(false);
                }}
                className="btn border-0 d-flex align-items-center justify-content-center rounded p-0"
                style={{ width: "40px", height: "40px", color: textColor }}
              >
                <i className={`pi ${menuOpen ? "pi-times" : "pi-bars"} fs-4`} />
              </button>

              <Link
                to="/"
                onClick={() => {
                  closeMenu();
                  setSearchOpen(false);
                }}
                className="d-inline-flex align-items-center"
              >
                <img
                  src={logoImg}
                  className="img-fluid"
                  style={{
                    width: "130px",
                    maxHeight: "46px",
                    objectFit: "contain",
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
                aria-label="Giỏ hàng"
                className="position-relative text-decoration-none d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px", color: textColor }}
              >
                <i className="pi pi-shopping-cart fs-5" />
                {totalQuantity > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark fw-bold"
                    style={{ fontSize: "10px" }}
                  >
                    {formattedQuantity}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile Dropdown Menu */}
            {menuOpen && (
              <div className="d-lg-none border-top mt-2 pt-2 pb-2 bg-white shadow-sm rounded px-3">
                <ul className="nav flex-column gap-1 fw-semibold mb-0">
                  {NAV_ITEMS.map((item, index) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={closeMenu}
                        className={`nav-link text-dark py-2 ${index !== NAV_ITEMS.length - 1 ? "border-bottom" : ""
                          }`}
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
          <div className="d-lg-none bg-white border-bottom shadow-sm p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-bold fs-6 mx-auto">Tìm kiếm sản phẩm</span>
              <button
                type="button"
                aria-label="Đóng tìm kiếm"
                onClick={() => setSearchOpen(false)}
                className="btn btn-light border-0 p-1 rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "32px", height: "32px" }}
              >
                <i className="pi pi-times"></i>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearchClick();
              }}
              className="input-group border rounded px-2 py-1 mb-2 bg-light align-items-center"
            >
              <input
                type="text"
                placeholder="Nhập tìm kiếm..."
                value={searchKeyword}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                className="form-control border-0 shadow-none bg-transparent"
              />
              <button
                type="submit"
                aria-label="Xác nhận tìm kiếm"
                className="btn border-0 bg-transparent text-muted px-2"
              >
                <i className="pi pi-search"></i>
              </button>
            </form>

            <div
              className="d-flex flex-wrap align-items-center gap-2 text-muted"
              style={{ fontSize: "13px" }}
            >
              <span className="text-dark fw-semibold">Sản phẩm bán chạy:</span>
              {["Cà phê", "Nguyên chất", "Rang xay"].map((tag) => (
                <Link
                  key={tag}
                  to={`/products?search=${encodeURIComponent(tag)}`}
                  onClick={() => setSearchOpen(false)}
                  className="text-decoration-underline text-primary"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Khoảng đệm tránh header fixed che nội dung trang con */}
      {!isHomePage && <div style={{ height: "104px" }} />}

      {!isHomePage && breadcrumbs.length > 0 && (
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
                  <React.Fragment key={`${item.url || item.label}-${index}`}>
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
          paddingBottom: isMobile ? "76px" : "20px",
        }}
      >
        <div
          className="py-3 py-md-4 border-bottom border-secondary border-opacity-25"
          style={{
            backgroundColor: "#e9e3dc",
            cursor: "grab",
            userSelect: "none",
          }}
          onMouseDown={handleBrandMouseDown}
          onMouseUp={handleBrandMouseUpOrLeave}
          onMouseLeave={handleBrandMouseUpOrLeave}
        >
          <div className="container">
            <Carousel.Root
              key={isMobile ? "brand-mobile-4" : "brand-desktop-5"}
              align="start"
              loop
              slidesPerPage={brandSlidesPerPage}
              spacing={isMobile ? 8 : 16}
              page={brandPage}
              onPageChange={(e) => {
                const nextPage = typeof e === "number" ? e : e?.page;
                if (typeof nextPage === "number" && !Number.isNaN(nextPage)) {
                  setBrandPage(
                    Math.min(Math.max(0, nextPage), totalBrandPages - 1),
                  );
                }
              }}
            >
              <Carousel.Content>
                {BRAND_IMAGES.map((brand) => (
                  <Carousel.Item key={brand.id}>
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
              <form
                onSubmit={(e) => e.preventDefault()}
                className="newsletter input-group mb-3"
              >
                <input
                  type="email"
                  className="form-control"
                  placeholder="Nhập email"
                  style={{ fontSize: "14px" }}
                />
                <button
                  type="submit"
                  className="btn btn-dark"
                  style={{ fontSize: "14px" }}
                >
                  ĐĂNG KÝ
                </button>
              </form>
              <div className="social d-flex gap-3 justify-content-center justify-content-lg-start mt-3">
                <a
                  href="#"
                  aria-label="Facebook"
                  className="text-white text-decoration-none bg-dark border border-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "36px", height: "36px" }}
                >
                  <FontAwesomeIcon icon={faFacebookF} />
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="text-white text-decoration-none bg-dark border border-secondary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: "36px", height: "36px" }}
                >
                  <FontAwesomeIcon icon={faInstagram} />
                </a>
                <a
                  href="#"
                  aria-label="YouTube"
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
              type="button"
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