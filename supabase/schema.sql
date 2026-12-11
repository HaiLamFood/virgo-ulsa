-- =====================================================
-- Virgo ULSA Customer Care - Supabase Schema
-- Chạy script này trong Supabase SQL Editor
-- =====================================================

-- 1. Bảng Đơn hàng (Orders)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,              -- VD: VU-1024
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text not null,
  delivery_slot text default 'Giao ngay (15-30 phút)',
  referral_code text,
  note text,
  items jsonb not null default '[]'::jsonb,     -- [{id, name, price, quantity, image}]
  subtotal integer not null default 0,
  points_earned integer not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'baking', 'delivering', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_code on public.orders(order_code);
create index if not exists idx_orders_phone on public.orders(customer_phone);

-- 2. Bảng Ticket Hỗ trợ & Khiếu nại (Support Tickets)
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null,             -- VD: TK-2048
  order_code text,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  category text not null
    check (category in ('quality_complaint', 'wrong_item', 'late_delivery', 'bulk_event', 'general')),
  product_type text not null default 'banh-ngot'
    check (product_type in ('banh-ngot', 'banh-hat', 'combo')),
  resolution_preference text not null default 'replace'
    check (resolution_preference in ('replace', 'refund', 'voucher', 'consult')),
  description text not null,
  image_urls text[] not null default '{}',      -- Tối đa 3 ảnh lỗi từ Supabase Storage
  status text not null default 'received'
    check (status in ('received', 'processing', 'resolved')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tickets_phone on public.support_tickets(customer_phone);
create index if not exists idx_tickets_code on public.support_tickets(ticket_code);

-- 3. Bảng Thành viên & Điểm thưởng ULSA (Loyalty & Referral)
create table if not exists public.loyalty_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text unique,
  phone text unique,
  student_name text not null,
  student_id text,                              -- Mã sinh viên ULSA (tùy chọn)
  points integer not null default 0,            -- 10.000đ = 1 điểm
  referral_code text unique not null,           -- VD: VIRGO-MINHANH
  referral_count integer not null default 0,    -- Số bạn đã giới thiệu thành công
  free_cookies_earned integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Bảng Đánh giá & Góp ý món mới (Customer Reviews & Suggestions)
create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  major_or_class text,                          -- VD: K19 Quản trị nhân lực ULSA
  product_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  new_flavor_suggestion text,                   -- Góp ý món mới / hương vị mới
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4b. Bảng Voucher đã phát hành (Issued Vouchers)
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  voucher_code text unique not null,          -- VD: COOKIES-1234, VIRGO15K-5678
  reward_type text not null
    check (reward_type in ('cookies', 'voucher15k')),
  reward_label text not null,
  points_cost integer not null default 10,
  min_order_amount integer not null default 0,
  loyalty_account_id uuid references public.loyalty_accounts(id) on delete set null,
  student_name text not null,
  phone text,
  status text not null default 'active'
    check (status in ('active', 'used')),
  created_at timestamptz not null default now(),
  used_at timestamptz
);

create index if not exists idx_vouchers_code on public.vouchers(voucher_code);
create index if not exists idx_vouchers_phone on public.vouchers(phone);

-- 5. Storage Bucket cho ảnh khiếu nại (tối đa 3 ảnh/ticket)
insert into storage.buckets (id, name, public)
values ('ticket-images', 'ticket-images', true)
on conflict (id) do nothing;

-- Policy cho phép upload & xem ảnh ticket công khai
create policy "Public read ticket images"
on storage.objects for select
using (bucket_id = 'ticket-images');

create policy "Public upload ticket images"
on storage.objects for insert
with check (bucket_id = 'ticket-images');

-- 6. Enable RLS (Server API routes dùng SUPABASE_SERVICE_ROLE_KEY sẽ bypass RLS an toàn)
alter table public.orders enable row level security;
alter table public.support_tickets enable row level security;
alter table public.loyalty_accounts enable row level security;
alter table public.customer_reviews enable row level security;
alter table public.vouchers enable row level security;

-- Cho phép đọc review đã duyệt ở client
create policy "Public read approved reviews"
on public.customer_reviews for select
using (is_approved = true);

-- 7. Cấp quyền truy cập schema & bảng cho service_role / anon / authenticated
-- (Tránh lỗi "permission denied for table ..." khi gọi API từ Next.js)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert, update on public.support_tickets to anon, authenticated;
grant select, insert, update on public.loyalty_accounts to anon, authenticated;
grant select, insert, update on public.customer_reviews to anon, authenticated;
grant select, insert, update on public.vouchers to anon, authenticated;

-- 8. Dữ liệu mẫu ban đầu (tùy chọn, an toàn khi chạy lại nhiều lần)
insert into public.orders (order_code, customer_name, customer_phone, delivery_address, delivery_slot, referral_code, note, items, subtotal, points_earned, status)
values
  ('VU-1024', 'Minh Anh', '0987654321', 'KTX ULSA - Phòng 304', 'Giờ nghỉ trưa (11h30 – 12h30)', 'VIRGO-LINH', 'Ít ngọt giúp mình nha', '[{"id":"SP02a","name":"Bánh tart trứng (truyền thống)","price":20000,"quantity":2},{"id":"SP01","name":"Bánh bò thốt nốt (kèm sốt cốt dừa 50ml)","price":80000,"quantity":1}]'::jsonb, 120000, 12, 'delivering')
on conflict (order_code) do nothing;

insert into public.support_tickets (ticket_code, order_code, customer_name, customer_phone, category, product_type, resolution_preference, description, status, admin_reply)
values
  ('TK-2048', 'VU-1021', 'Hoàng Nam', '0912345678', 'quality_complaint', 'banh-ngot', 'replace', '1 chiếc tart trứng mix quả bị hơi móp phần viền do shipper di chuyển gấp.', 'processing', 'Virgo ULSA đã tiếp nhận và đang nướng mẻ mới để đổi lại cho Nam trong khung 16h30 nhé!')
on conflict (ticket_code) do nothing;

insert into public.loyalty_accounts (phone, student_name, student_id, points, referral_code, referral_count, free_cookies_earned)
values
  ('0987654321', 'Minh Anh', 'ULSA-K19-042', 18, 'VIRGO-MINHANH', 3, 3)
on conflict (phone) do nothing;
