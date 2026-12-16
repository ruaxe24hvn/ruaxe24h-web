import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import PostsManager from "@/components/admin/PostsManager";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

export const metadata: Metadata = {
  title: "Bài viết",
};

async function PostsContent() {
  let posts: Post[] = [];
  const supabase = await createSupabaseServer();
  if (supabase) {
    const { data } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
    posts = (data as Post[] | null) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Quản lý Bài viết</h1>
        <p className="mt-1 text-sm text-muted">
          Soạn thảo bài viết Markdown, phân loại 8 chủ đề và gán thứ tự 4 bước trong Lộ trình đọc.
        </p>
      </div>
      <PostsManager initialPosts={posts} />
    </div>
  );
}

export default function AdminPostsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Quản lý Bài viết" />}>
      <PostsContent />
    </Suspense>
  );
}
