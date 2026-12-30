create table if not exists nguoi_hoc (
  id bigint generated always as identity primary key,
  ten text not null, email text not null unique, zalo text not null, viec text not null default '',
  mat_khau text not null,
  mo_khoa_luc timestamptz,            -- null = chưa mua
  khoa boolean not null default false, -- true = đã hoàn tiền hoặc bị chặn
  ma_dat_lai text, dat_lai_het_han timestamptz,
  tao_luc timestamptz not null default now()
);
create table if not exists phien (
  ma_bam text primary key,
  nguoi_id bigint not null references nguoi_hoc(id) on delete cascade,
  het_han timestamptz not null, tao_luc timestamptz not null default now()
);
create table if not exists don_hang (
  id bigint generated always as identity primary key,
  ma text not null unique,
  nguoi_id bigint not null references nguoi_hoc(id),
  so_tien bigint not null,
  trang_thai text not null default 'cho' check (trang_thai in ('cho','da_tra','da_hoan')),
  tao_luc timestamptz not null default now(), tra_luc timestamptz
);
create table if not exists giao_dich (
  sepay_id bigint primary key,
  so_tien bigint not null, noi_dung text not null, don_id bigint references don_hang(id),
  ket_qua text not null,               -- khop, thieu_tien, da_tra_roi, khong_khop
  goc jsonb not null, tao_luc timestamptz not null default now()
);
create table if not exists bai_hoc (
  ma text primary key, noi_dung jsonb not null, video_id text
);
create table if not exists tep (
  ma text primary key, ten text not null, du_lieu bytea not null
);
create table if not exists tien_do (
  nguoi_id bigint not null references nguoi_hoc(id) on delete cascade,
  ma text not null, xem_luc timestamptz not null default now(), xong boolean not null default false,
  primary key (nguoi_id, ma)
);
create table if not exists luot_tai (
  nguoi_id bigint not null references nguoi_hoc(id) on delete cascade,
  ma text not null, luc timestamptz not null default now()
);
create table if not exists dem_thu (
  khoa text not null, luc timestamptz not null default now()
);
create index if not exists dem_thu_i on dem_thu (khoa, luc);
create index if not exists don_hang_i on don_hang (nguoi_id);
-- Lúc gửi thư xác nhận gần nhất, null = chưa gửi được
alter table nguoi_hoc add column if not exists thu_luc timestamptz;
-- Phục vụ báo cáo
alter table nguoi_hoc add column if not exists hoat_dong_luc timestamptz;
alter table tien_do add column if not exists xong_luc timestamptz;
alter table don_hang add column if not exists hoan_luc timestamptz;
create table if not exists bao_cao_ngay (ngay date primary key, gui_luc timestamptz not null default now());
-- Khóa 2: Làm video AI với Claude
alter table nguoi_hoc add column if not exists mo_khoa_2 timestamptz;
alter table don_hang add column if not exists khoa_hoc smallint not null default 1;
-- Mã giảm giá tặng người học xong cả khóa: mỗi khóa một mã, gắn với đúng tài khoản. Đã dùng = có đơn đã trả mang mã này.
create table if not exists ma_giam (
  ma text primary key, nguoi_id bigint not null references nguoi_hoc(id) on delete cascade,
  tu_khoa smallint not null, so_tien bigint not null, tao_luc timestamptz not null default now(),
  unique (nguoi_id, tu_khoa)
);
alter table don_hang add column if not exists ma_giam text;
-- Khóa 3: AI cho kế toán
alter table nguoi_hoc add column if not exists mo_khoa_3 timestamptz;

-- Người để lại tên và Zalo để nhận sổ tay miễn phí. Mỗi số Zalo một dòng.
create table if not exists nhan_so_tay (
  id bigint generated always as identity primary key,
  zalo text not null unique, ten text not null, nguon text not null default '',
  lan int not null default 1, tao_luc timestamptz not null default now()
);

-- Mỗi tài khoản chỉ xem video trên một thiết bị một lúc: phiên đang giữ quyền xem và lần báo gần nhất
alter table nguoi_hoc add column if not exists xem_phien text;
alter table nguoi_hoc add column if not exists xem_luc timestamptz;
-- vao = đăng nhập, chuyen = giành quyền xem sang máy khác. Chỉ đếm, không lưu tên máy.
create table if not exists lan_vao (
  nguoi_id bigint not null references nguoi_hoc(id) on delete cascade,
  loai text not null, luc timestamptz not null default now()
);
create index if not exists lan_vao_i on lan_vao (nguoi_id, luc);
