import type {
  CustomerReview,
  LoyaltyAccount,
  OrderRecord,
  OrderStatus,
  SupportTicket,
  TicketCategory,
  TicketResolution,
  TicketStatus,
  VoucherRecord,
} from "@/types/support";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; color: string; stepIndex: number }
> = {
  pending: {
    label: "Chờ xác nhận",
    color: "bg-[#FFF8E1] text-[#9C4221] border-[#FFD166]/50",
    stepIndex: 0,
  },
  confirmed: {
    label: "Đã xác nhận",
    color: "bg-[#E6F7EE] text-[#2D6A4F] border-[#74C69D]/50",
    stepIndex: 1,
  },
  baking: {
    label: "Đang làm bánh mới",
    color: "bg-[#FFE5EC] text-[#C9184A] border-[#FF758F]/50",
    stepIndex: 2,
  },
  delivering: {
    label: "Đang giao tới ULSA",
    color: "bg-[#E0F2FE] text-[#0369A1] border-[#38BDF8]/50",
    stepIndex: 3,
  },
  completed: {
    label: "Đã giao thành công",
    color: "bg-[#E6F7EE] text-[#1B4332] border-[#52B788]/50",
    stepIndex: 4,
  },
  cancelled: {
    label: "Đã hủy",
    color: "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]",
    stepIndex: -1,
  },
};

export const TICKET_STATUS_META: Record<
  TicketStatus,
  { label: string; color: string }
> = {
  received: {
    label: "Đã tiếp nhận",
    color: "bg-[#FFF8E1] text-[#9C4221] border-[#FFD166]/50",
  },
  processing: {
    label: "Đang xử lý",
    color: "bg-[#E0F2FE] text-[#0369A1] border-[#38BDF8]/50",
  },
  resolved: {
    label: "Hoàn tất",
    color: "bg-[#E6F7EE] text-[#2D6A4F] border-[#74C69D]/50",
  },
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  quality_complaint: "Khiếu nại chất lượng / hư hỏng",
  wrong_item: "Giao nhầm món / thiếu món",
  late_delivery: "Giao trễ giờ hẹn",
  bulk_event: "Đặt bánh số lượng lớn / CLB ULSA",
  general: "Tư vấn chung / Hỏi đáp",
};

export const TICKET_RESOLUTION_LABELS: Record<TicketResolution, string> = {
  replace: "Đổi bánh mới miễn phí",
  refund: "Hoàn tiền 100%",
  voucher: "Tặng voucher / cookies bù đắp",
  consult: "Tư vấn & giải đáp",
};

export const DELIVERY_SLOTS = [
  "Giao nhanh (15–30 phút)",
  "Giờ ra chơi sáng (9h15 – 9h45)",
  "Giờ nghỉ trưa (11h30 – 12h30)",
  "Giờ tan học chiều (16h30 – 17h30)",
  "Buổi tối KTX (19h30 – 21h00)",
];

export const FAQ_ITEMS = [
  {
    category: "Chính sách đổi trả",
    question: "Bánh bị móp, giao nhầm hoặc có vấn đề chất lượng thì xử lý thế nào?",
    answer:
      "Virgo ULSA cam kết bảo hành 100%: đổi bánh mới miễn phí hoặc hoàn tiền ngay nếu bạn gửi yêu cầu kèm ảnh trong vòng 2 giờ kể từ lúc nhận với bánh ngọt tươi, và trong vòng 24 giờ với bánh hạt dinh dưỡng.",
  },
  {
    category: "Bảo quản & Dị ứng",
    question: "Bánh hạt dinh dưỡng và bánh ngọt bảo quản được bao lâu?",
    answer:
      "Bánh ngọt thủ công ngon nhất trong ngày (bảo quản ngăn mát tủ lạnh tối đa 2–3 ngày, làm ấm lại trước khi ăn). Bánh hạt eat-clean để nơi khô ráo thoáng mát được 14–21 ngày. Lưu ý: dòng bánh hạt có chứa hạnh nhân, óc chó, hạt điều, mật ong và yến mạch.",
  },
  {
    category: "Giao hàng ULSA",
    question: "Tiệm giao ở đâu quanh trường ULSA và mất phí ship bao nhiêu?",
    answer:
      "Tiệm freeship cho đơn từ 60.000đ tại Cổng chính ULSA (43 Trần Duy Hưng), KTX ULSA và các giảng đường. Đơn dưới 60.000đ phí ship đồng giá sinh viên 5.000đ–10.000đ, giao trong 15–30 phút.",
  },
  {
    category: "Tích điểm & Giới thiệu",
    question: "Cách tích điểm thành viên và nhận Cookies mềm miễn phí ra sao?",
    answer:
      "Mỗi 10.000đ trên hóa đơn hợp lệ bạn tích được 1 điểm Virgo: 10 điểm đổi ngay 1 bánh cookies mềm, 15 điểm đổi voucher giảm 15.000đ (áp dụng đơn từ 70.000đ). Khi bạn bè nhập mã giới thiệu cá nhân của bạn lúc đặt hàng, bạn được tặng ngay 1 bánh cookies mềm socola miễn phí!",
  },
  {
    category: "Đặt bánh sự kiện CLB",
    question: "CLB / Lớp tại ULSA muốn đặt teabreak số lượng lớn có ưu đãi không?",
    answer:
      "Đơn từ 15 phần trở lên cho sự kiện CLB, hội thảo hoặc sinh nhật lớp được giảm 10%–15%, hỗ trợ in thiệp chúc mừng miễn phí và giao đúng giờ. Vui lòng đặt trước ít nhất 24 giờ qua mục Ticket hoặc Zalo tiệm.",
  },
];

export const DEMO_ORDERS: OrderRecord[] = [
  {
    id: "demo-order-1",
    order_code: "VU-1024",
    customer_name: "Minh Anh",
    customer_phone: "0987654321",
    delivery_address: "KTX ULSA - Phòng 304",
    delivery_slot: "Giờ nghỉ trưa (11h30 – 12h30)",
    referral_code: "VIRGO-LINH",
    note: "Ít ngọt giúp mình nha",
    items: [
      {
        id: "SP02a",
        name: "Bánh tart trứng (truyền thống)",
        price: 20000,
        quantity: 2,
      },
      {
        id: "SP01",
        name: "Bánh bò thốt nốt (kèm sốt cốt dừa 50ml)",
        price: 80000,
        quantity: 1,
      },
    ],
    subtotal: 120000,
    points_earned: 12,
    status: "delivering",
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-order-2",
    order_code: "VU-1021",
    customer_name: "Hoàng Nam",
    customer_phone: "0912345678",
    delivery_address: "Cổng chính ULSA (43 Trần Duy Hưng)",
    delivery_slot: "Giao nhanh (15–30 phút)",
    items: [
      {
        id: "SP02b",
        name: "Bánh tart trứng mix quả",
        price: 35000,
        quantity: 2,
      },
    ],
    subtotal: 70000,
    points_earned: 7,
    status: "completed",
    created_at: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
  },
];

export const DEMO_TICKETS: SupportTicket[] = [
  {
    id: "demo-ticket-1",
    ticket_code: "TK-2048",
    order_code: "VU-1021",
    customer_name: "Hoàng Nam",
    customer_phone: "0912345678",
    category: "quality_complaint",
    product_type: "banh-ngot",
    resolution_preference: "replace",
    description:
      "1 chiếc tart trứng mix quả bị hơi móp phần viền do shipper di chuyển gấp.",
    image_urls: [],
    status: "processing",
    admin_reply:
      "Virgo ULSA đã tiếp nhận và đang nướng mẻ mới để đổi lại cho Nam trong khung 16h30 nhé!",
    created_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
];

export const DEMO_LOYALTY: LoyaltyAccount = {
  id: "demo-loyalty-1",
  phone: "0987654321",
  student_name: "Minh Anh",
  student_id: "ULSA-D19-042",
  points: 18,
  referral_code: "VIRGO-MINHANH",
  referral_count: 3,
  free_cookies_earned: 3,
  created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
};

export const DEMO_REVIEWS: CustomerReview[] = [
  {
    id: "demo-rev-1",
    customer_name: "Thảo Nhi",
    major_or_class: "D19 Quản lí nguồn nhân lực ULSA",
    product_name: "Bánh bò thốt nốt (kèm sốt cốt dừa 50ml)",
    rating: 5,
    comment:
      "Bánh mềm rễ tre đúng vị, sốt cốt dừa béo thơm mà không bị ngấy. Ship tới cổng trường còn ấm nóng!",
    new_flavor_suggestion: "Mong tiệm ra thêm vị matcha kem phô mai ạ.",
    is_approved: true,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-rev-2",
    customer_name: "Đức Anh",
    major_or_class: "K20 Công tác xã hội ULSA",
    product_name: "Bánh tart trứng (truyền thống)",
    rating: 5,
    comment:
      "Giá 20k quá ổn áp cho sinh viên, vỏ giòn rụm. Mình giới thiệu 2 bạn cùng phòng được tặng cookies siêu ngon.",
    is_approved: true,
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const DEMO_VOUCHERS: VoucherRecord[] = [
  {
    id: "demo-v-1",
    voucher_code: "COOKIES-4821",
    reward_type: "cookies",
    reward_label: "1 Bánh Cookies mềm",
    points_cost: 10,
    min_order_amount: 0,
    student_name: "Minh Anh",
    phone: "0987654321",
    status: "active",
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-v-2",
    voucher_code: "VIRGO15K-9012",
    reward_type: "voucher15k",
    reward_label: "Voucher giảm 15.000đ",
    points_cost: 15,
    min_order_amount: 70000,
    student_name: "Hoàng Nam",
    phone: "0912345678",
    status: "used",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    used_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
