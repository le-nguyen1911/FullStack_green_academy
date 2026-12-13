import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Carousel } from "@primereact/ui/carousel";
import { Rating } from "@primereact/ui/rating";
import { Divider } from "@primereact/ui/divider";
import { fetchProducts } from "../../redux/slices/productSlice";
import axios from "../../util/axios";
import { formatVND } from "../../util/format";
import { cld } from "../../util/image";
import AnimatedContent from "../../util/AnimatedContent";
import styles from "./Homepage.module.css";

const NO_IMAGE = "https://placehold.co/300x220?text=No+Image";
const MAX_CATEGORIES = 6;
const MAX_DESKTOP_CATEGORY_STEPS = 4;
const MAX_MOBILE_CATEGORY_STEPS = 5;

const ASSET_IMAGES = [
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate1.png",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate2.png",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate3.png",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate4.png",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate5.png",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate6.png",
];

const CATEGORY_IMAGE_RULES = [
  { keywords: ["xay", "ground"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate1.png" },
  { keywords: ["hạt", "hat", "bean"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate2.png" },
  { keywords: ["đặc sản", "dac san", "specialty"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate3.png" },
  { keywords: ["trà", "tra", "tea"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate4.png" },
  { keywords: ["pha máy", "espresso", "máy"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate5.png" },
  { keywords: ["dụng cụ", "dung cu", "phụ kiện", "phu kien"], img: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate6.png" },
];

const FALLBACK_CATEGORIES = [
  {
    id: 1,
    name: "Cà phê Xay",
    image_categories: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate1.png",
  },
  {
    id: 2,
    name: "Cà phê Hạt",
    image_categories: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate2.png",
  },
  {
    id: 3,
    name: "Cà phê Đặc Sản",
    image_categories: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-cate3.png",
  },
];

const HIGHLIGHTS = [
  { id: "01", title: "Hạt cà phê chất lượng" },
  { id: "02", title: "Rang xay tại chỗ" },
  { id: "03", title: "Đa dạng sản phẩm" },
];

const PRODUCTION_STEPS = [
  {
    id: 1,
    title: "Trồng Và Thu Hoạch",
    to: "gioi-thieu",
    image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-step1.png",
    description:
      "Quy trình bắt đầu với việc chọn lựa những quả cà phê chín màu đỏ đậm, sau đó tiến hành thu hoạch kỹ lưỡng.",
  },
  {
    id: 2,
    title: "Xử Lý Hạt Cà Phê",
    to: "#",
    image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-step2.png",
    description:
      "Sau khi thu hoạch, hạt cà phê được tách chất bã và vỏ thông qua các quá trình xử lý tiên tiến.",
  },
  {
    id: 3,
    title: "Rang Hạt Cà Phê",
    to: "#",
    image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-step3.png",
    description:
      "Hạt cà phê sau khi được xử lý sẽ được mang đi rang để tạo ra hương vị đặc trưng tuyệt hảo.",
  },
  {
    id: 4,
    title: "Pha Chế & Thưởng Thức",
    to: "#",
    image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/h28-step4.png",
    description:
      "Cuối cùng, hạt cà phê được xay nhuyễn và sẵn sàng phục vụ những ly cà phê thơm ngon nhất.",
  },
];

const BREWING_METHODS = [
  { id: 1, name: "Cold Brew", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-1.png" },
  { id: 2, name: "Kalita Wave", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-2.png" },
  { id: 3, name: "Chemex", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-3.png" },
  { id: 4, name: "Espresso", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-4.png" },
  { id: 5, name: "Pour-Over", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-5.png" },
  { id: 6, name: "Flash Brew", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-6.png" },
  { id: 7, name: "Máy pha tự động", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-7.png" },
  { id: 8, name: "Hario V60", image: "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/galaxy-8.png" },
];

const CUSTOMER_REVIEWS = [
  {
    id: 1,
    name: "Hữu Phước",
    role: "Khách hàng",
    title: "Cà phê thơm ngon",
    review:
      "Cà phê thơm ngon, vị đậm đà, uống rất vừa miệng. Đóng gói cẩn thận, giao hàng nhanh. Sẽ tiếp tục ủng hộ shop!",
  },
  {
    id: 2,
    name: "Hải Yến",
    role: "Khách hàng",
    title: "Chất lượng tuyệt vời",
    review:
      "Chất lượng sản phẩm rất tốt, cafe có mùi thơm đặc trưng, pha lên rất ngon. Giá cả hợp lý, rất đáng mua nhé!",
  },
  {
    id: 3,
    name: "Trọng Nghĩa",
    role: "Khách hàng",
    title: "Hương vị chuẩn gu",
    review:
      "Cafe thơm, vị ngon, không bị đắng gắt. Rất thích hợp để thưởng thức mỗi buổi sáng. Sẽ mua lại lần sau!",
  },
  {
    id: 4,
    name: "Trọng Nhân",
    role: "Khách hàng",
    title: "Shop tư vấn nhiệt tình",
    review:
      "Shop tư vấn nhiệt tình, giao hàng nhanh, đóng gói cẩn thận. Sản phẩm đúng mô tả, rất hài lòng!",
  },
  {
    id: 5,
    name: "Hoài An",
    role: "Khách hàng",
    title: "Trải nghiệm rất tốt",
    review:
      "Lần đầu mua tại shop nhưng trải nghiệm rất tốt. Nhân viên hỗ trợ chu đáo, hàng được đóng gói đẹp và sạch sẽ.",
  },
  {
    id: 6,
    name: "Thiện Nhân",
    role: "Khách hàng",
    title: "Sản phẩm rất đáng tiền",
    review:
      "Shop bán hàng có tâm, chất lượng tốt, giá cả hợp lý. Sẽ giới thiệu bạn bè và tiếp tục ủng hộ shop lâu dài!",
  },
];

const INSTAGRAM_GALLERY = [
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/insta1",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/insta2",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/insta3",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/insta4",
  "https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/insta5",
];

const normalizeText = (str = "") =>
  String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();

const resolveCategoryAsset = (item, index) => {
  const combined = `${normalizeText(item?.slug)} ${normalizeText(item?.name)}`;
  const matched = CATEGORY_IMAGE_RULES.find((entry) =>
    entry.keywords.some((kw) => combined.includes(normalizeText(kw))),
  );
  return matched ? matched.img : ASSET_IMAGES[index % ASSET_IMAGES.length];
};

const isActiveCategory = (item) => {
  const raw = item?.status;
  if (raw === 0 || raw === "0" || raw === false) return false;
  const val = String(raw ?? "active").trim().toLowerCase();
  return !["inactive", "ngừng hoạt động", "ngung hoat dong", "disabled"].includes(val);
};

const extractCategoryList = (resData) => {
  const root = resData ?? {};
  const payload =
    root?.data && typeof root.data === "object" && !Array.isArray(root.data)
      ? root.data
      : root;

  return (
    [
      payload?.items,
      payload?.categories,
      payload?.rows,
      payload?.data,
      root?.data,
      root,
    ].find(Array.isArray) || []
  );
};

const toImageUrl = (raw) => {
  if (!raw) return "";
  const val =
    typeof raw === "object"
      ? raw?.url || raw?.image_url || raw?.secure_url || raw?.src || ""
      : raw;
  if (typeof val !== "string") return "";
  const clean = val.trim();
  if (!clean) return "";
  if (
    ["http://", "https://", "data:", "blob:", "/"].some((prefix) =>
      clean.startsWith(prefix),
    )
  ) {
    return clean;
  }
  try {
    return cld(clean, "w_400,f_auto,q_auto") || clean;
  } catch {
    return clean;
  }
};

const extractProductImages = (item) => {
  const urls = [];
  const pushUrl = (raw) => {
    const resolved = toImageUrl(raw);
    if (resolved && !urls.includes(resolved)) {
      urls.push(resolved);
    }
  };

  pushUrl(item?.image_url);
  pushUrl(item?.image);
  pushUrl(item?.thumbnail);

  const rawList = item?.images ?? item?.product_images ?? [];
  if (Array.isArray(rawList)) {
    rawList.forEach(pushUrl);
  } else if (typeof rawList === "string") {
    const trimmed = rawList.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) parsed.forEach(pushUrl);
      } catch {
        pushUrl(trimmed);
      }
    } else if (trimmed) {
      pushUrl(trimmed);
    }
  }

  return urls.length > 0 ? urls : [NO_IMAGE];
};

const resolveDisplayPrice = (product) => {
  const candidates = [
    product?.min_price,
    product?.sale_price,
    product?.price,
    product?.unit_price,
  ];
  for (const val of candidates) {
    if (
      val !== undefined &&
      val !== null &&
      val !== "" &&
      !Number.isNaN(Number(val))
    ) {
      return Number(val);
    }
  }
  return 0;
};

const resolveVariantId = (product) => {
  const variants = Array.isArray(product?.variants)
    ? product.variants
    : Array.isArray(product?.product_variants)
      ? product.product_variants
      : [];
  return (
    product?.variant_id ??
    product?.default_variant_id ??
    variants[0]?.id ??
    null
  );
};

const SectionReveal = ({ children }) => (
  <div className="container my-5">
    <AnimatedContent
      distance={100}
      direction="vertical"
      duration={0.8}
      ease="power3.out"
      blur={0}
      stagger={0.08}
      threshold={0.1}
    >
      {children}
    </AnimatedContent>
  </div>
);

const PaginationControls = ({ page, totalSteps, onPrev, onNext, compact = false }) => (
  <div
    className={`d-flex align-items-center justify-content-center gap-3 ${compact ? "mt-3 mt-md-4" : "mt-4"
      }`}
  >
    <button onClick={onPrev} className={styles.pagiBtn} aria-label="Previous">
      {compact ? (
        <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>&#8249;</span>
      ) : (
        <h1>&#8249;</h1>
      )}
    </button>
    <span
      className={styles.pagiText}
      style={compact ? { fontSize: "0.9rem" } : undefined}
    >
      {page + 1} / {totalSteps}
    </span>
    <button onClick={onNext} className={styles.pagiBtn} aria-label="Next">
      {compact ? (
        <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>&#8250;</span>
      ) : (
        <h1>&#8250;</h1>
      )}
    </button>
  </div>
);

const Homepage = ({ categoryId = null, limit = 12, redirectTo = "/cart" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const productListState = useSelector((state) => state.products.list);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 768 : false,
  );

  // Danh mục
  const [categoryPage, setCategoryPage] = useState(0);
  const [categories, setCategories] = useState(
    FALLBACK_CATEGORIES.slice(0, MAX_CATEGORIES),
  );

  // Sản phẩm đóng gói
  const [productPage, setProductPage] = useState(0);
  const [addingId, setAddingId] = useState(null);

  // Phương pháp pha chế
  const [methodPage, setMethodPage] = useState(0);

  // Đánh giá khách hàng
  const [reviewPage, setReviewPage] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const handleChange = () => setIsMobile(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      try {
        const res = await axios.get("categories", {
          params: { page: 1, limit: MAX_CATEGORIES, sort: "newest" },
          signal: controller.signal,
        });

        const activeList = extractCategoryList(res?.data)
          .filter(isActiveCategory)
          .slice(0, MAX_CATEGORIES);

        if (activeList.length > 0) {
          setCategories(
            activeList.map((item, idx) => ({
              id: item?.id ?? idx + 1,
              name: item?.name || `Danh mục ${idx + 1}`,
              slug: item?.slug || "",
              image_categories: resolveCategoryAsset(item, idx),
            })),
          );
          setCategoryPage(0);
        }
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          console.error("Không thể tải danh mục:", err);
        }
      }
    };

    loadCategories();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    dispatch(
      fetchProducts({
        page: 1,
        limit,
        sort: "newest",
        ...(categoryId ? { category_id: String(categoryId) } : {}),
      }),
    );
    setProductPage(0);
  }, [dispatch, categoryId, limit]);

  const rawProducts = Array.isArray(productListState?.items)
    ? productListState.items
    : [];

  const products = rawProducts
    .filter((item) => {
      if (!categoryId) return true;
      const ids = [item?.category_id, item?.categoryId, item?.category?.id]
        .filter((v) => v !== undefined && v !== null && v !== "")
        .map(String);
      return ids.includes(String(categoryId));
    })
    .map((item, idx) => ({
      ...item,
      id: item?.id ?? idx + 1,
      productImages: extractProductImages(item),
      displayPrice: resolveDisplayPrice(item),
      variantId: resolveVariantId(item),
      ratingValue: Math.min(
        5,
        Math.max(0, Number(item?.rating ?? item?.avg_rating ?? 5) || 5),
      ),
    }));

  const categorySlidesPerPage = isMobile ? 2 : 3;
  const categoryTotalSteps = Math.min(
    isMobile ? MAX_MOBILE_CATEGORY_STEPS : MAX_DESKTOP_CATEGORY_STEPS,
    Math.max(1, categories.length),
  );

  const productSlidesPerPage = isMobile ? 2 : 4;
  const maxProductSteps = isMobile ? 5 : 3;
  const productTotalSteps =
    products.length > 0
      ? Math.min(
        maxProductSteps,
        Math.max(
          1,
          Math.ceil(products.length / Math.max(1, productSlidesPerPage - 1)),
        ),
      )
      : maxProductSteps;

  const methodTotalSteps = isMobile ? BREWING_METHODS.length : 3;
  const reviewTotalSteps = isMobile ? 5 : 3;

  useEffect(() => {
    if (categoryPage >= categoryTotalSteps) setCategoryPage(0);
  }, [categoryPage, categoryTotalSteps]);

  useEffect(() => {
    if (productPage >= productTotalSteps) setProductPage(0);
  }, [productPage, productTotalSteps]);

  useEffect(() => {
    if (methodPage >= methodTotalSteps) setMethodPage(0);
  }, [methodPage, methodTotalSteps]);

  useEffect(() => {
    if (reviewPage >= reviewTotalSteps) setReviewPage(0);
  }, [reviewPage, reviewTotalSteps]);

  const createDragHandlers = (onPrev, onNext) => {
    const isDragging = { current: false };
    const startX = { current: 0 };

    return {
      onMouseDown: (e) => {
        isDragging.current = true;
        startX.current = e.clientX;
      },
      onMouseUp: (e) => {
        if (!isDragging.current) return;
        isDragging.current = false;
        const diffX = e.clientX - startX.current;
        if (diffX < -40) onNext();
        else if (diffX > 40) onPrev();
      },
      onMouseLeave: (e) => {
        if (!isDragging.current) return;
        isDragging.current = false;
        const diffX = e.clientX - startX.current;
        if (diffX < -40) onNext();
        else if (diffX > 40) onPrev();
      },
    };
  };

  const stepPrev = (setPageFn, total) => () =>
    setPageFn((prev) => (prev <= 0 ? total - 1 : prev - 1));

  const stepNext = (setPageFn, total) => () =>
    setPageFn((prev) => (prev >= total - 1 ? 0 : prev + 1));

  const onCategoryPrev = stepPrev(setCategoryPage, categoryTotalSteps);
  const onCategoryNext = stepNext(setCategoryPage, categoryTotalSteps);
  const categoryDrag = createDragHandlers(onCategoryPrev, onCategoryNext);

  const onProductPrev = stepPrev(setProductPage, productTotalSteps);
  const onProductNext = stepNext(setProductPage, productTotalSteps);

  const onMethodPrev = stepPrev(setMethodPage, methodTotalSteps);
  const onMethodNext = stepNext(setMethodPage, methodTotalSteps);
  const methodDrag = createDragHandlers(onMethodPrev, onMethodNext);

  const touchStartX = useRef(0);
  const handleMethodTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleMethodTouchEnd = (e) => {
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    if (diffX < -40) onMethodNext();
    else if (diffX > 40) onMethodPrev();
  };

  const onReviewPrev = stepPrev(setReviewPage, reviewTotalSteps);
  const onReviewNext = stepNext(setReviewPage, reviewTotalSteps);
  const reviewDrag = createDragHandlers(onReviewPrev, onReviewNext);

  const handleAddToCart = async (e, product) => {
    e?.stopPropagation?.();
    if (!product?.id || addingId) return;

    setAddingId(product.id);
    const payload = {
      product_id: product.id,
      ...(product.variantId ? { variant_id: product.variantId } : {}),
      quantity: 1,
    };

    try {
      let synced = false;
      for (const endpoint of ["cart/items", "cart"]) {
        try {
          await axios.post(endpoint, payload);
          synced = true;
          break;
        } catch (err) {
          const status = err?.response?.status;
          if (status && ![404, 405].includes(status)) {
            throw err;
          }
        }
      }

      if (!synced) {
        const currentCart = JSON.parse(localStorage.getItem("local_cart") || "[]");
        const existingIdx = currentCart.findIndex(
          (item) =>
            String(item.product_id) === String(product.id) &&
            String(item.variant_id || "") === String(product.variantId || ""),
        );

        if (existingIdx >= 0) {
          currentCart[existingIdx].quantity += 1;
        } else {
          currentCart.push({
            ...payload,
            name: product.name,
            price: product.displayPrice,
            image: product.productImages?.[0] || NO_IMAGE,
          });
        }
        localStorage.setItem("local_cart", JSON.stringify(currentCart));
      }

      navigate(redirectTo, { state: { addedProductId: product.id } });
    } catch (error) {
      console.error("Lỗi gọi API cart:", error);
      if (error?.response?.status === 401) {
        navigate("/login", { state: { from: redirectTo } });
      } else {
        navigate(`/products/${product.id}`);
      }
    } finally {
      setAddingId(null);
    }
  };

  const mobileMethodItems = Array.from({ length: 3 }, (_, idx) => {
    const itemIndex = (methodPage + idx) % BREWING_METHODS.length;
    return BREWING_METHODS[itemIndex];
  });

  return (
    <div className={styles.homepageWrapper}>
      {/* Hero Video */}
      <section className={styles.heroVideo}>
        <iframe
          className={styles.heroVideoIframe}
          src="https://www.youtube.com/embed/87eb45AYeBE?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&start=336&end=405&enablejsapi=1&modestbranding=1&iv_load_policy=3&disablekb=1"
          title="Coffee Background"
          frameBorder="0"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
        <div className={styles.videoOverlay} />
      </section>

      {/* Cà phê nguyên chất + Danh mục nổi bật */}
      <div className="container my-5">
        <div className="container my-5">
          <div className="row">
            <div className="col-12 col-md-5 mb-2 mb-md-0 text-center text-md-start">
              <h2 className="text-center text-md-start">CÀ PHÊ NGUYÊN CHẤT</h2>
              <h6 className="text-muted mt-2 text-center text-md-start">
                Cà phê nguyên chất được chế biến 100% nguyên chất, không pha trộn
                với bất kỳ loại hạt cà phê nào khác.
              </h6>
              <Link
                to="/products"
                className="nav-link text-dark d-flex align-items-center gap-2 mt-3 fw-bold"
              >
                <span>Khám Phá</span>
                <i className="pi pi-arrow-right" />
              </Link>

              <img
                src="https://res.cloudinary.com/pmzfoggf/image/upload/f_auto/q_auto/Frame-13020.png"
                alt="Coffee"
                className="img-fluid mt-3"
              />
            </div>

            <div className="col-12 col-md-6">
              <AnimatedContent
                distance={100}
                direction="vertical"
                duration={0.8}
                ease="power3.out"
                blur={0}
                stagger={0.08}
                threshold={0.1}
              >
                {categories.length > 0 && (
                  <section className="container p-0">
                    <div className="row mb-3 align-items-center">
                      <div className="col-12 col-md-5 mb-2 mb-md-0 text-center text-md-start">
                        <h2 className="d-flex justify-content-center">
                          CHẤT LƯỢNG THƠM NGON
                        </h2>
                      </div>
                      <div className="col-12 col-md-7 text-center text-md-start">
                        <h6
                          className="text-muted m-0"
                          style={{
                            fontSize: isMobile ? "0.8rem" : undefined,
                            lineHeight: isMobile ? "1.45" : undefined,
                          }}
                        >
                          Những hạt cà phê này thường được trồng theo phương pháp
                          bền vững, không sử dụng hóa chất độc hại, tôn trọng môi
                          trường và người lao động.
                        </h6>
                      </div>
                    </div>

                    <div
                      {...categoryDrag}
                      style={{ cursor: "grab", userSelect: "none" }}
                    >
                      <Carousel.Root
                        key={isMobile ? "mobile-categories" : "desktop-categories"}
                        align="start"
                        loop
                        slidesPerPage={categorySlidesPerPage}
                        spacing={isMobile ? 10 : 16}
                        page={categoryPage}
                        onPageChange={(e) => {
                          const nextPage = typeof e === "number" ? e : e?.page;
                          if (
                            typeof nextPage === "number" &&
                            !Number.isNaN(nextPage)
                          ) {
                            setCategoryPage(
                              Math.min(
                                Math.max(0, nextPage),
                                categoryTotalSteps - 1,
                              ),
                            );
                          }
                        }}
                      >
                        <Carousel.Content>
                          {categories.map((category) => (
                            <Carousel.Item
                              key={category.id}
                              style={{ height: "auto", display: "flex" }}
                            >
                              <div className={styles.item} style={{ height: "100%" }}>
                                <div
                                  className={styles.card}
                                  style={{
                                    height: "auto",
                                    minHeight: "100%",
                                    overflow: "visible",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    padding: isMobile ? "12px 8px" : undefined,
                                  }}
                                >
                                  <div
                                    className={styles.imgBox}
                                    style={{
                                      height: "auto",
                                      overflow: "visible",
                                      width: "100%",
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "center",
                                    }}
                                  >
                                    <img
                                      src={category.image_categories}
                                      alt={category.name}
                                      className={styles.image}
                                      style={{
                                        userSelect: "none",
                                        pointerEvents: "none",
                                        width: isMobile ? "82%" : "100%",
                                        aspectRatio: "1 / 1",
                                        objectFit: "cover",
                                        borderRadius: "50%",
                                      }}
                                    />
                                    <h4
                                      className={styles.name}
                                      style={{
                                        fontSize: isMobile ? "0.82rem" : "1rem",
                                        lineHeight: "1.35",
                                        marginTop: isMobile ? "10px" : "20px",
                                        minHeight: isMobile ? "34px" : "46px",
                                        overflow: "visible",
                                        wordBreak: "break-word",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        textAlign: "center",
                                      }}
                                    >
                                      {category.name}
                                    </h4>
                                  </div>
                                </div>
                              </div>
                            </Carousel.Item>
                          ))}
                        </Carousel.Content>
                      </Carousel.Root>
                    </div>

                    <PaginationControls
                      page={categoryPage}
                      totalSteps={categoryTotalSteps}
                      onPrev={onCategoryPrev}
                      onNext={onCategoryNext}
                      compact
                    />
                  </section>
                )}
              </AnimatedContent>
            </div>
          </div>
        </div>
      </div>

      {/* Sản phẩm đóng gói */}
      <SectionReveal>
        {productListState?.status === "failed" ? (
          <section className="container text-center py-4">
            <p className="text-red-600 text-sm">
              {productListState.error || "Không thể tải danh sách sản phẩm."}{" "}
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    fetchProducts({
                      page: 1,
                      limit,
                      sort: "newest",
                      ...(categoryId ? { category_id: String(categoryId) } : {}),
                    }),
                  )
                }
                className="underline"
              >
                Thử lại
              </button>
            </p>
          </section>
        ) : (
          products.length > 0 && (
            <section className="container">
              <div className="text-center">
                <h2 className="d-flex justify-content-center">SẢN PHẨM ĐÓNG GÓI</h2>
                <h6 className="d-flex justify-content-center">
                  Nhâm nhi mỗi ngày với những loại cà phê đặc biệt như Arabica,
                  Robusta, Espresso và nhiều hơn nữa!
                </h6>
              </div>

              <Carousel.Root
                align="start"
                loop
                slidesPerPage={productSlidesPerPage}
                spacing={16}
                page={productPage}
                onPageChange={(e) => {
                  const nextPage = typeof e === "number" ? e : e?.page;
                  if (typeof nextPage === "number" && !Number.isNaN(nextPage)) {
                    setProductPage(
                      Math.min(Math.max(0, nextPage), productTotalSteps - 1),
                    );
                  }
                }}
              >
                <Carousel.Content>
                  {products.map((product) => {
                    const primaryImg = product.productImages?.[0] || NO_IMAGE;
                    const hoverImg = product.productImages?.[1] || null;
                    const displayPrice = product.displayPrice ?? 0;
                    const isAdding = String(addingId) === String(product.id);

                    return (
                      <Carousel.Item key={product.id}>
                        <div className={styles.item}>
                          <div
                            className={styles.card}
                            onClick={(e) => handleAddToCart(e, product)}
                            style={{
                              cursor: isAdding ? "wait" : "pointer",
                              opacity: isAdding ? 0.7 : 1,
                            }}
                          >
                            <div
                              className={styles.imageWrapper}
                              style={{
                                width: "100%",
                                height: "220px",
                                position: "relative",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <img
                                src={primaryImg}
                                alt={product.name}
                                className={styles.defaultImage}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "contain",
                                  display: "block",
                                }}
                              />
                              {hoverImg && (
                                <div
                                  className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center border!"
                                  style={{
                                    background: "#fff",
                                    opacity: 0,
                                    transition: "opacity 0.3s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.opacity = 1;
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.opacity = 0;
                                  }}
                                >
                                  <img
                                    src={hoverImg}
                                    alt={product.name}
                                    className={styles.hoverImage}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "contain",
                                      display: "block",
                                    }}
                                  />
                                </div>
                              )}
                            </div>

                            <div className="mt-3 d-flex flex-column align-items-center text-center">
                              <Rating.Root
                                value={product.ratingValue}
                                readOnly
                                allowHalf={false}
                              >
                                {Array.from({ length: 5 }, (_, idx) => (
                                  <Rating.Option key={idx} index={idx}>
                                    <Rating.On>
                                      <i className="pi pi-star-fill text-amber-500!" />
                                    </Rating.On>
                                    <Rating.Off>
                                      <i className="pi pi-star text-gray-300!" />
                                    </Rating.Off>
                                  </Rating.Option>
                                ))}
                              </Rating.Root>

                              <h4
                                className={styles.name}
                                style={{
                                  fontSize: "1rem",
                                  marginTop: "8px",
                                  minHeight: "40px",
                                }}
                              >
                                {product.name}
                              </h4>

                              <h4
                                className={styles.price}
                                style={{ fontWeight: "bold", marginTop: "4px" }}
                              >
                                {typeof formatVND === "function"
                                  ? formatVND(displayPrice)
                                  : displayPrice.toLocaleString("vi-VN") + "₫"}
                              </h4>
                            </div>
                          </div>
                        </div>
                      </Carousel.Item>
                    );
                  })}
                </Carousel.Content>
              </Carousel.Root>

              <PaginationControls
                page={productPage}
                totalSteps={productTotalSteps}
                onPrev={onProductPrev}
                onNext={onProductNext}
              />
            </section>
          )
        )}
      </SectionReveal>

      {/* Sự vượt trội hàng đầu */}
      <SectionReveal>
        <div
          className="container"
          style={{
            overflow: "hidden",
            border: "1px solid #c4c4c4",
            borderRadius: "10px",
            width: "94%",
            height: "auto",
            paddingBottom: "20px",
          }}
        >
          <div className="row align-items-center">
            <div className="col-12 col-md-6 max-w-30rem mx-auto my-3 overflow-hidden font-sans">
              <div className="p-3 p-md-5 text-center">
                <h2
                  className="text-3xl font-extrabold uppercase mt-2 mb-3"
                  style={{ color: "#3d180a" }}
                >
                  SỰ VƯỢT TRỘI HÀNG ĐẦU
                </h2>

                <h6 className="text-muted mt-2">
                  Khám phá yếu tố chất lượng hàng đầu của sản phẩm cà phê tại cửa
                  hàng của chúng tôi, nơi mang đến cho bạn trải nghiệm thưởng
                  thức cà phê nguyên chất tuyệt vời nhất.
                </h6>

                <div className="row justify-content-center mb-5">
                  <div className="col-12 d-flex flex-column align-items-start px-4">
                    {HIGHLIGHTS.map((item) => (
                      <div key={item.id} className="w-100">
                        <div
                          className="d-flex justify-content-start py-2"
                          style={{ color: "#3d180a", fontSize: "25px" }}
                        >
                          <span className="text-xl font-medium text-800 me-4">
                            {item.id}
                          </span>
                          <span className="text-xl font-medium text-900">
                            {item.title}
                          </span>
                        </div>
                        <Divider className="my-1 border-gray w-100" />
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to="/products"
                  className="no-underline inline-block font-semibold px-5 py-3 border-round-lg shadow-2 transition-colors transition-duration-200"
                  style={{
                    backgroundColor: "#6f3f22",
                    color: "#ffffff",
                    width: "200px",
                    borderRadius: "8px",
                    textDecoration: "none",
                  }}
                >
                  Khám Phá Ngay
                </Link>
              </div>
            </div>

            <div className="col-12 col-md-6 text-center my-3">
              <img
                src="https://chapelyard.co.uk/wp-content/uploads/2025/02/cafe-dereham.png"
                alt="Sự vượt trội hàng đầu"
                width="100%"
                style={{ maxWidth: "500px", height: "auto" }}
              />
            </div>
          </div>
        </div>
      </SectionReveal>

      {/* Hành trình sản xuất cà phê */}
      <SectionReveal>
        <div className="container my-5" style={{ maxWidth: "1100px" }}>
          <div className="mb-5 text-center">
            <h2 className="d-flex justify-content-center">
              HÀNH TRÌNH SẢN XUẤT CÀ PHÊ
            </h2>
            <h6 className="text-muted mt-2">
              Khám phá quy trình chất lượng hàng đầu của sản phẩm cà phê tại cửa
              hàng của chúng tôi.
            </h6>
          </div>

          <div className="row g-3 g-md-4">
            {PRODUCTION_STEPS.map((step) => (
              <div className="col-6" key={step.id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="row g-0 align-items-center">
                    <div className="col-md-5">
                      <div className={styles.imgBox}>
                        <img
                          src={step.image}
                          alt={step.title}
                          className="img-fluid rounded-start w-100"
                          style={{ height: "220px", objectFit: "cover" }}
                        />
                      </div>
                    </div>
                    <div className="col-md-7">
                      <div className="card-body p-2 p-md-3">
                        <h5 className="card-title mt-1">
                          <Link
                            to={step.to}
                            className="text-decoration-none text-dark"
                          >
                            <h3 className="fs-6 fs-md-5 fw-bold">{step.title}</h3>
                          </Link>
                        </h5>
                        <p className="card-text text-muted small mt-2 d-none d-md-block">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionReveal>

      {/* Khám phá hương vị cà phê đa dạng */}
      <SectionReveal>
        <section
          className="container p-0 no-scrollbar"
          style={{ overflow: "hidden" }}
        >
          <style>{`
            .no-scrollbar,
            .no-scrollbar * {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
            .no-scrollbar::-webkit-scrollbar,
            .no-scrollbar *::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          <div className="mb-5 text-center">
            <h2 className="d-flex justify-content-center">
              KHÁM PHÁ HƯƠNG VỊ CÀ PHÊ ĐA DẠNG
            </h2>
            <h6 className="text-muted mt-2">
              Tìm hiểu những kiến thức cơ bản về pha cà phê, bao gồm các phương
              pháp pha cà phê khác nhau.
            </h6>
          </div>

          {isMobile ? (
            <div
              onTouchStart={handleMethodTouchStart}
              onTouchEnd={handleMethodTouchEnd}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "6px",
                width: "100%",
                padding: "0 8px",
                boxSizing: "border-box",
              }}
            >
              {mobileMethodItems.map((method) => (
                <div key={method.id} style={{ minWidth: 0 }}>
                  <div
                    className={styles.imgBox}
                    style={{
                      padding: "4px",
                      width: "100%",
                      boxSizing: "border-box",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        background: "transparent",
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          width: "82px",
                          height: "82px",
                          borderRadius: "50%",
                          backgroundColor: "#FFF8EE",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                          padding: "6px",
                          boxSizing: "border-box",
                          flexShrink: 0,
                        }}
                      >
                        <img
                          className={styles.items}
                          src={method.image}
                          alt={method.name}
                          style={{
                            userSelect: "none",
                            pointerEvents: "none",
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                      <h4
                        style={{
                          fontSize: "0.75rem",
                          marginTop: "8px",
                          textAlign: "center",
                          fontWeight: "600",
                          color: "#333",
                          lineHeight: 1.25,
                          wordBreak: "break-word",
                        }}
                      >
                        {method.name}
                      </h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              {...methodDrag}
              style={{ cursor: "grab", userSelect: "none" }}
            >
              <Carousel.Root
                align="start"
                loop
                slidesPerPage={6}
                page={methodPage}
                onPageChange={(e) => {
                  const nextPage = typeof e === "number" ? e : e?.page;
                  if (typeof nextPage === "number" && !Number.isNaN(nextPage)) {
                    setMethodPage(nextPage);
                  }
                }}
              >
                <Carousel.Content>
                  {BREWING_METHODS.map((method) => (
                    <Carousel.Item key={method.id}>
                      <div
                        className={styles.imgBox}
                        style={{
                          padding: "10px",
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            background: "transparent",
                            width: "100%",
                          }}
                        >
                          <div
                            style={{
                              width: "160px",
                              height: "160px",
                              borderRadius: "50%",
                              backgroundColor: "#FFF8EE",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              overflow: "hidden",
                              padding: "10px",
                              boxSizing: "border-box",
                              flexShrink: 0,
                            }}
                          >
                            <img
                              className={styles.items}
                              src={method.image}
                              alt={method.name}
                              style={{
                                userSelect: "none",
                                pointerEvents: "none",
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                              }}
                            />
                          </div>
                          <h4
                            style={{
                              fontSize: "1.05rem",
                              marginTop: "12px",
                              textAlign: "center",
                              fontWeight: "600",
                              color: "#333",
                              lineHeight: 1.25,
                              wordBreak: "break-word",
                            }}
                          >
                            {method.name}
                          </h4>
                        </div>
                      </div>
                    </Carousel.Item>
                  ))}
                </Carousel.Content>
              </Carousel.Root>
            </div>
          )}

          <PaginationControls
            page={methodPage}
            totalSteps={methodTotalSteps}
            onPrev={onMethodPrev}
            onNext={onMethodNext}
          />
        </section>
      </SectionReveal>

      {/* Đánh giá khách hàng */}
      <SectionReveal>
        <section className="container p-0">
          <div className="mb-5 text-center">
            <h2 className="d-flex justify-content-center">ĐÁNH GIÁ KHÁCH HÀNG</h2>
            <h6 className="text-muted mt-2">
              Nhâm nhi mỗi ngày với những loại cà phê đặc biệt như Arabica,
              Robusta, Espresso và nhiều hơn nữa!
            </h6>
          </div>

          <div
            {...reviewDrag}
            style={{ cursor: "grab", userSelect: "none" }}
          >
            <Carousel.Root
              align="start"
              loop
              slidesPerPage={isMobile ? 2 : 4}
              spacing={16}
              page={reviewPage}
              onPageChange={(e) => {
                const nextPage = typeof e === "number" ? e : e?.page;
                if (typeof nextPage === "number" && !Number.isNaN(nextPage)) {
                  setReviewPage(nextPage);
                }
              }}
            >
              <Carousel.Content>
                {CUSTOMER_REVIEWS.map((item) => (
                  <Carousel.Item key={item.id}>
                    <div
                      className={styles.item}
                      style={{ padding: "10px", height: "100%" }}
                    >
                      <div
                        className={styles.card}
                        style={{
                          padding: "24px",
                          borderRadius: "12px",
                          border: "1px solid #eaeaea",
                          backgroundColor: "#fff",
                          height: "100%",
                          minHeight: "280px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                          }}
                        >
                          <div
                            className={`d-flex justify-content-center align-items-center mb-3 ${styles.starSpacing}`}
                            style={{ width: "100%", color: "#ffe920" }}
                          >
                            <Rating.Root value={5} readOnly allowHalf={false}>
                              {Array.from({ length: 5 }, (_, idx) => (
                                <Rating.Option key={idx} index={idx}>
                                  <Rating.On>
                                    <span className="pi pi-star-fill text-amber-500!" />
                                  </Rating.On>
                                  <Rating.Off>
                                    <span className="pi pi-star" />
                                  </Rating.Off>
                                </Rating.Option>
                              ))}
                            </Rating.Root>
                          </div>

                          <h5
                            style={{
                              fontSize: "1.05rem",
                              fontWeight: "bold",
                              textAlign: "center",
                              marginBottom: "10px",
                              color: "#494949",
                            }}
                          >
                            {item.title}
                          </h5>

                          <p
                            style={{
                              fontSize: "0.9rem",
                              color: "#666",
                              textAlign: "center",
                              lineHeight: "1.5",
                              margin: 0,
                            }}
                          >
                            "{item.review}"
                          </p>
                        </div>

                        <div
                          className="text-center mt-3 pt-3"
                          style={{ borderTop: "1px solid #f0f0f0" }}
                        >
                          <span
                            style={{
                              fontWeight: "600",
                              fontSize: "0.95rem",
                              color: "#333",
                            }}
                          >
                            {item.name}
                          </span>
                          <span style={{ fontSize: "0.85rem", color: "#888" }}>
                            {" "}
                            - {item.role}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Carousel.Item>
                ))}
              </Carousel.Content>
            </Carousel.Root>
          </div>

          <PaginationControls
            page={reviewPage}
            totalSteps={reviewTotalSteps}
            onPrev={onReviewPrev}
            onNext={onReviewNext}
          />
        </section>
      </SectionReveal>

      {/* Instagram */}
      <SectionReveal>
        <div>
          <div className="mb-5 text-center">
            <h2 className="d-flex justify-content-center">
              THEO DÕI TRÊN INSTAGRAM
            </h2>
            <h6 className="text-muted mt-2">
              Khám phá thế giới đa dạng của cà phê thông qua những hình ảnh
              tuyệt đẹp. Đắm chìm trong hương vị đậm đà và thơm ngon của cà phê,
              cùng tận hưởng sự sáng tạo và cảm nhận sâu lắng từ mỗi giọt cà
              phê. Hãy để chúng tôi dẫn bạn vào cuộc hành trình khám phá vị ngon
              và thú vị của cà phê!
            </h6>
          </div>

          <div className="row g-3 justify-content-center align-items-center">
            {INSTAGRAM_GALLERY.map((imgSrc, index) => (
              <div className="col-6 col-sm-4 col-md-2" key={index}>
                <div className={styles.imgBox}>
                  <img
                    src={imgSrc}
                    alt={`Instagram ${index + 1}`}
                    width="100%"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionReveal>
    </div>
  );
};

export default Homepage;
