-- Cho phép bỏ trống các cột mà web coi là không bắt buộc (kiểu "| null" trong src/types/database.ts).
-- Ví dụ: lưu bài viết không có ảnh bìa bị lỗi NOT NULL ở posts.cover_public_id.
-- Không thay đổi dữ liệu. Cột không tồn tại hoặc đã cho phép trống sẽ được bỏ qua.

do $$
declare
  r record;
begin
  for r in
    select c.table_name, c.column_name
    from information_schema.columns c
    join (values
      ('site_settings', 'facebook_url'),
      ('site_settings', 'youtube_url'),
      ('site_settings', 'tiktok_url'),
      ('site_settings', 'social_links'),
      ('site_settings', 'departments'),
      ('site_settings', 'regional_reps'),
      ('site_settings', 'google_rating'),
      ('site_settings', 'google_review_count'),
      ('site_settings', 'logo_public_id'),
      ('site_settings', 'partner_logo_public_id'),
      ('site_settings', 'hero_badge'),
      ('site_settings', 'hero_title'),
      ('site_settings', 'hero_subtitle'),
      ('site_settings', 'hero_stats'),
      ('site_settings', 'hero_image_public_id'),
      ('site_settings', 'og_image_public_id'),
      ('site_settings', 'stats'),
      ('site_settings', 'full_payment_promo'),
      ('page_sections', 'config'),
      ('products', 'sku'),
      ('products', 'short_desc'),
      ('products', 'description'),
      ('products', 'price'),
      ('products', 'price_label'),
      ('products', 'unit'),
      ('products', 'specs'),
      ('products', 'image_public_id'),
      ('products', 'gallery_public_ids'),
      ('products', 'warranty_months'),
      ('products', 'spare_parts_policy'),
      ('products', 'is_new'),
      ('pricing_packages', 'badge'),
      ('pricing_packages', 'price'),
      ('pricing_packages', 'prefix'),
      ('pricing_packages', 'description'),
      ('pricing_packages', 'features'),
      ('pricing_addons', 'category'),
      ('pricing_addons', 'group'),
      ('pricing_addons', 'price'),
      ('pricing_addons', 'unit'),
      ('pricing_addons', 'pricing_type'),
      ('pricing_addons', 'description'),
      ('posts', 'excerpt'),
      ('posts', 'content'),
      ('posts', 'content_md'),
      ('posts', 'category'),
      ('posts', 'topic'),
      ('posts', 'cover_public_id'),
      ('posts', 'author'),
      ('posts', 'read_time_minutes'),
      ('posts', 'is_featured'),
      ('posts', 'roadmap_step'),
      ('posts', 'published_at'),
      ('stations', 'district'),
      ('stations', 'province'),
      ('stations', 'maps_url'),
      ('stations', 'phone'),
      ('stations', 'bays_count'),
      ('stations', 'status'),
      ('stations', 'image_public_id'),
      ('reviews', 'role_or_location'),
      ('reviews', 'station_name'),
      ('reviews', 'avatar_public_id'),
      ('videos', 'description'),
      ('videos', 'youtube_id'),
      ('videos', 'youtube_url'),
      ('videos', 'cloudinary_public_id'),
      ('videos', 'thumbnail_public_id'),
      ('videos', 'duration'),
      ('leads', 'email'),
      ('leads', 'province'),
      ('leads', 'department'),
      ('leads', 'interest'),
      ('leads', 'budget'),
      ('leads', 'message'),
      ('leads', 'source_page'),
      ('leads', 'payload')
    ) as v(table_name, column_name)
      on v.table_name = c.table_name::text and v.column_name = c.column_name::text
    where c.table_schema = 'public' and c.is_nullable = 'NO'
  loop
    execute format('alter table public.%I alter column %I drop not null', r.table_name, r.column_name);
  end loop;
end
$$;
