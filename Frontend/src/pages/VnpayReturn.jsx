import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { CheckCircle2, XCircle } from "lucide-react";
import { fetchCart } from "../redux/slices/cartSlice";
import { useAuth } from "../hooks/useAuth";

const VNPAY_MESSAGES = {
  "00": "Giao dịch thanh toán qua VNPay đã hoàn tất thành công.",
  "07": "Trừ tiền thành công nhưng giao dịch bị nghi ngờ (liên hệ VNPay).",
  "09": "Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking tại ngân hàng.",
  "10": "Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần.",
  "11": "Đã hết hạn chờ thanh toán. Vui lòng thực hiện lại giao dịch.",
  "12": "Thẻ/Tài khoản của khách hàng bị khóa.",
  "13": "Nhập sai mật khẩu xác thực giao dịch (OTP).",
  "24": "Bạn đã hủy giao dịch thanh toán VNPay.",
  "51": "Tài khoản không đủ số dư để thực hiện giao dịch.",
  "65": "Tài khoản đã vượt quá hạn mức giao dịch trong ngày.",
  "75": "Ngân hàng thanh toán đang bảo trì.",
  "79": "Nhập sai mật khẩu thanh toán quá số lần quy định.",
  "97": "Chữ ký xác thực từ cổng thanh toán không hợp lệ.",
  "04": "Số tiền thanh toán không khớp với đơn hàng.",
};

export default function VnpayReturn() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();

  const status = params.get("status");
  const orderId = params.get("orderId") || "";
  const code = params.get("code") || "99";
  const isSuccess = status === "success" && code === "00";

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);

  const description =
    VNPAY_MESSAGES[code] ||
    (isSuccess
      ? "Thanh toán thành công."
      : "Thanh toán thất bại hoặc đã bị hủy. Đơn hàng chưa thanh toán đã được hủy tự động.");

  return (
    <div className="min-h-[60vh] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border bg-white p-8 text-center shadow-sm">
        <div className="flex justify-center mb-4">
          {isSuccess ? (
            <CheckCircle2 size={56} className="text-green-600" />
          ) : (
            <XCircle size={56} className="text-red-600" />
          )}
        </div>

        <h2
          className={`text-2xl font-bold ${
            isSuccess ? "text-green-700" : "text-red-600"
          }`}
        >
          {isSuccess ? "Thanh toán VNPay thành công!" : "Thanh toán VNPay thất bại"}
        </h2>

        <p className="mt-3 text-sm text-gray-600">{description}</p>

        {orderId && (
          <p className="mt-2 text-sm text-gray-500">
            Mã đơn hàng:{" "}
            <span className="font-mono font-semibold text-gray-800">
              {orderId}
            </span>
          </p>
        )}

        {!isSuccess && code && (
          <p className="mt-1 text-xs text-gray-400">Mã phản hồi VNPay: {code}</p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="rounded-lg bg-[#6f4e37] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5c4033]"
            onClick={() => navigate("/account/orders")}
          >
            Xem đơn hàng của tôi
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#6f4e37] px-5 py-2.5 text-sm font-medium text-[#6f4e37] hover:bg-[#6f4e37]/10"
            onClick={() => navigate("/products")}
          >
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    </div>
  );
}
