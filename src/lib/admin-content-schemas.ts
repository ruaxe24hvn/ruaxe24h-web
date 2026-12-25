import { z } from "zod";

export const stationSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Vui lòng nhập tên điểm vận hành.").max(160),
  address: z.string().trim().min(3, "Vui lòng nhập địa chỉ điểm lắp.").max(300),
  district: z.string().trim().max(100).default(""),
  province: z.string().trim().max(100).default(""),
  maps_url: z.string().trim().max(2000).default(""),
  phone: z.string().trim().max(40).default(""),
  bays_count: z.number().int().min(1).max(99).nullable().default(2),
  status: z.string().trim().max(60).default("Đang hoạt động"),
  image_public_id: z.string().trim().max(1000).default(""),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(10),
});

export const reviewSchema = z.object({
  id: z.string().trim().optional(),
  customer_name: z.string().trim().min(2, "Vui lòng nhập tên khách hàng.").max(120),
  role_or_location: z.string().trim().max(140).default(""),
  station_name: z.string().trim().max(140).default(""),
  rating: z.number().int().min(1).max(5).default(5),
  content: z.string().trim().min(5, "Vui lòng nhập nội dung đánh giá.").max(1500),
  avatar_public_id: z.string().trim().max(1000).default(""),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(10),
});

export const videoSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề video.").max(200),
  description: z.string().trim().max(600).default(""),
  youtube_url: z.string().trim().min(5, "Vui lòng dán đường dẫn hoặc mã YouTube.").max(300),
  thumbnail_public_id: z.string().trim().max(1000).default(""),
  duration: z.string().trim().max(20).default(""),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(10),
});

export const faqSchema = z.object({
  id: z.string().trim().optional(),
  scope: z.enum(["home", "product", "shop", "reviews", "contact"]),
  question: z.string().trim().min(5, "Vui lòng nhập câu hỏi.").max(300),
  answer: z.string().trim().min(5, "Vui lòng nhập câu trả lời.").max(2000),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(10),
});

export type StationInput = z.infer<typeof stationSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type VideoInput = z.infer<typeof videoSchema>;
export type FaqInput = z.infer<typeof faqSchema>;
