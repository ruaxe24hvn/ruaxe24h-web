-- Bỏ danh sách chủ đề cũ gắn cứng trong DB vì không khớp 8 chủ đề của web
-- (BLOG_TOPICS trong src/lib/blog-helpers.ts, ví dụ 'dau-tu-chi-phi').
-- Form /admin/posts đã giới hạn chủ đề bằng ô chọn. Không thay đổi dữ liệu.

alter table public.posts drop constraint if exists posts_category_check;
