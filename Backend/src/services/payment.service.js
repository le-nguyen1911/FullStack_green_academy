const pool = require("../config/database");
const AppError = require("../utils/AppError");
const orders = require("../models/order.model");
const payments = require("../models/payment.model");
const { buildPaymentUrl, verifyReturnSignature } = require("../utils/vnpay");

const withTransaction = async (work) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const createVnpayPayment = async ({ userId, orderId, ipAddr, locale }) => {
  if (!orderId) throw new AppError(400, "Thiếu order_id");

  const order = await withTransaction(async (db) => {
    const row = await orders.findForUpdate(db, orderId);
    if (!row || row.user_id !== userId) {
      throw new AppError(404, "Không tìm thấy đơn hàng");
    }
    if (String(row.status || "").toUpperCase() !== "PENDING") {
      throw new AppError(409, "Đơn hàng không ở trạng thái chờ thanh toán");
    }

    const existingPayment = await payments.findByOrderId(db, orderId);
    if (existingPayment?.payment_status === "PAID") {
      throw new AppError(409, "Đơn hàng này đã được thanh toán");
    }

    if (!existingPayment) {
      await payments.create(db, {
        order_id: orderId,
        payment_method: "E_WALLET",
        payment_status: "UNPAID",
      });
    }

    const detail = await orders.detail(db, userId, orderId);
    return detail;
  });

  const paymentUrl = buildPaymentUrl({
    orderId: order.id,
    amountVnd: order.total_amount,
    orderInfo: `Thanh toan don hang ${order.id}`,
    ipAddr,
    locale,
  });

  return {
    order_id: order.id,
    paymentUrl,
  };
};

const processVnpayCallback = async (query) => {
  const validSig = verifyReturnSignature(query);
  const orderId = String(query?.vnp_TxnRef || "").trim();
  const responseCode = String(query?.vnp_ResponseCode || "");
  const transactionStatus = String(query?.vnp_TransactionStatus || "");
  const vnpAmount = Number(query?.vnp_Amount || 0);

  if (!validSig) {
    return {
      ok: false,
      rspCode: "97",
      message: "Chữ ký không hợp lệ",
      orderId,
      responseCode: "97",
    };
  }

  if (!orderId) {
    return {
      ok: false,
      rspCode: "01",
      message: "Không tìm thấy mã đơn hàng",
      orderId: "",
      responseCode: "01",
    };
  }

  return withTransaction(async (db) => {
    const order = await orders.findForUpdate(db, orderId);
    if (!order) {
      return {
        ok: false,
        rspCode: "01",
        message: "Đơn hàng không tồn tại",
        orderId,
        responseCode: "01",
      };
    }

    const expectedAmount = Math.round(Number(order.total_amount) * 100);
    if (!Number.isFinite(vnpAmount) || vnpAmount !== expectedAmount) {
      return {
        ok: false,
        rspCode: "04",
        message: "Số tiền thanh toán không khớp",
        orderId,
        responseCode: "04",
      };
    }

    const existingPayment = await payments.findByOrderId(db, orderId);
    if (existingPayment?.payment_status === "PAID") {
      return {
        ok: true,
        rspCode: "02",
        message: "Đơn hàng đã được xác nhận thanh toán trước đó",
        orderId,
        responseCode: "00",
      };
    }

    const isSuccess = responseCode === "00" && transactionStatus === "00";

    if (isSuccess) {
      if (!existingPayment) {
        await payments.create(db, {
          order_id: orderId,
          payment_method: "E_WALLET",
          payment_status: "UNPAID",
        });
      }
      await payments.markPaid(db, orderId);
      if (String(order.status || "").toUpperCase() === "PENDING") {
        await orders.updateStatus(db, order.user_id, orderId, "CONFIRMED", {
          isAdminOrManager: true,
        });
      }
      return {
        ok: true,
        rspCode: "00",
        message: "Thanh toán thành công",
        orderId,
        responseCode: "00",
      };
    }

    await payments.markFailed(db, orderId);
    if (String(order.status || "").toUpperCase() === "PENDING") {
      await orders.updateStatus(db, order.user_id, orderId, "CANCELLED", {
        isAdminOrManager: true,
      });
      await orders.restoreStock(db, orderId);
    }

    return {
      ok: false,
      rspCode: "00",
      message: "Thanh toán không thành công hoặc đã bị hủy",
      orderId,
      responseCode: responseCode || "99",
    };
  });
};

module.exports = {
  createVnpayPayment,
  processVnpayCallback,
};
