export type OrderStatus =
  | "pending"
  | "confirmed"
  | "baking"
  | "delivering"
  | "completed"
  | "cancelled";

export interface OrderItemRecord {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface OrderRecord {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  delivery_address: string;
  delivery_slot: string;
  referral_code?: string | null;
  note?: string | null;
  items: OrderItemRecord[];
  subtotal: number;
  points_earned: number;
  status: OrderStatus;
  created_at: string;
  updated_at?: string;
}

export type TicketCategory =
  | "quality_complaint"
  | "wrong_item"
  | "late_delivery"
  | "bulk_event"
  | "general";

export type TicketProductType = "banh-ngot" | "banh-hat" | "combo";

export type TicketResolution = "replace" | "refund" | "voucher" | "consult";

export type TicketStatus = "received" | "processing" | "resolved";

export interface SupportTicket {
  id: string;
  ticket_code: string;
  order_code?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  category: TicketCategory;
  product_type: TicketProductType;
  resolution_preference: TicketResolution;
  description: string;
  image_urls: string[];
  status: TicketStatus;
  admin_reply?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface LoyaltyAccount {
  id: string;
  email?: string | null;
  phone?: string | null;
  student_name: string;
  student_id?: string | null;
  points: number;
  referral_code: string;
  referral_count: number;
  free_cookies_earned: number;
  created_at: string;
}

export type VoucherStatus = "active" | "used";

export interface VoucherRecord {
  id: string;
  voucher_code: string;
  reward_type: "cookies" | "voucher15k";
  reward_label: string;
  points_cost: number;
  min_order_amount: number;
  loyalty_account_id?: string | null;
  student_name: string;
  phone?: string | null;
  status: VoucherStatus;
  created_at: string;
  used_at?: string | null;
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  major_or_class?: string | null;
  product_name: string;
  rating: number;
  comment: string;
  new_flavor_suggestion?: string | null;
  is_approved: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
