import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Carousel } from "@primereact/ui/carousel";
import { Button } from "@primereact/ui/button";
import { ChevronLeft } from "@primeicons/react/chevron-left";
import { ChevronRight } from "@primeicons/react/chevron-right";
import ProductCard from "./Card";

function getSlides(width) {
  if (width < 640) return 2;
  if (width < 1024) return 3;
  return 4;
}

export default function RelatedProducts() {
  const { items = [], status } = useSelector((s) => s.products.related);

  const [screenSlides, setScreenSlides] = useState(() =>
    typeof window === "undefined" ? 4 : getSlides(window.innerWidth),
  );

  useEffect(() => {
    const update = () => setScreenSlides(getSlides(window.innerWidth));
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const isLoading = status === "loading";

  if (!isLoading && items.length === 0) return null;

  const slidesPerPage = Math.min(screenSlides, Math.max(items.length, 1));
  const showNav = items.length > slidesPerPage;

  return (
    <section className="mt-10 sm:mt-12 w-full min-w-0 overflow-hidden">
      {isLoading ? (
        <>
          <h2 className="mb-5 text-lg sm:text-xl font-semibold text-stone-900">
            SẢN PHẨM LIÊN QUAN
          </h2>
          <p className="py-6 text-center text-sm text-stone-500">
            Đang tải sản phẩm...
          </p>
        </>
      ) : (
        <Carousel.Root
          key={`${items.length}-${slidesPerPage}`} // ép remount khi đổi số slide/dữ liệu
          className="w-full min-w-0"
          slidesPerPage={slidesPerPage}
          spacing={16}
          loop={false}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-semibold text-stone-900">
              SẢN PHẨM LIÊN QUAN
            </h2>

            {showNav && (
              <div className="flex shrink-0 items-center gap-2">
                <Carousel.Prev
                  as={Button}
                  size="small"
                  severity="secondary"
                  variant="outlined"
                  iconOnly
                  aria-label="Sản phẩm trước"
                  className="h-9! w-9!"
                >
                  <ChevronLeft />
                </Carousel.Prev>

                <Carousel.Next
                  as={Button}
                  size="small"
                  severity="secondary"
                  variant="outlined"
                  iconOnly
                  aria-label="Sản phẩm tiếp theo"
                  className="h-9! w-9!"
                >
                  <ChevronRight />
                </Carousel.Next>
              </div>
            )}
          </div>

          <Carousel.Content className="min-w-0 mb-2">
            {items.map((product) => (
              <Carousel.Item key={product.id} className="min-w-0">
                <ProductCard p={product} />
              </Carousel.Item>
            ))}
          </Carousel.Content>
        </Carousel.Root>
      )}
    </section>
  );
}
