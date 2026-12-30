"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getBlogPosts, type BlogPost } from "@/lib/blog";
import { MOCK_BLOGS } from "@/data/mockBlogs";
import { useLanguage } from "@/contexts/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

function toBlogPost(post: (typeof MOCK_BLOGS)[number]): BlogPost {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    content: post.content || "",
    excerpt: post.excerpt,
    author: post.author,
    authorId: post.authorId,
    category: post.category,
    location: post.location,
    tags: post.tags,
    image: post.image || undefined,
    videoUrl: post.videoUrl || undefined,
    isPublished: post.isPublished,
    publishedAt: post.publishedAt || undefined,
    views: post.views,
    likes: post.likes,
    comments: post.comments,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

export function LatestNews() {
  const { t } = useLanguage();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(false);
      const response = await getBlogPosts({ limit: 3, published: true });
      if (cancelled) return;

      if (response.success && response.data.length > 0) {
        setPosts(response.data.slice(0, 3));
      } else {
        setPosts(MOCK_BLOGS.slice(0, 3).map(toBlogPost));
        setError(!response.success);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="clinical-surface py-14 sm:py-20" aria-labelledby="latest-news-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="secondary" className="mb-3">
              {t("news.badge") || "Latest News"}
            </Badge>
            <h2 id="latest-news-heading" className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("news.title") || "Health updates and hospital news"}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {t("news.subtitle") || "Stay informed with clinical updates, community health stories, and hospital announcements."}
            </p>
          </div>
          <Button asChild variant="secondary" className="w-fit">
            <Link href="/blogs">{t("news.view_all") || "View all news"}</Link>
          </Button>
        </div>

        {loading ? (
          <Card className="flex min-h-56 items-center justify-center">
            <p className="text-sm text-muted-foreground">{t("news.loading") || "Loading news..."}</p>
          </Card>
        ) : posts.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">{t("news.empty") || "No news articles are available right now."}</p>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {posts.map((post) => {
              const image = post.image;
              const date = post.publishedAt || post.createdAt;
              return (
                <Card key={post.id} className="group flex flex-col overflow-hidden">
                  <Link href="/blogs" className="relative block aspect-[16/10] overflow-hidden bg-muted">
                    {image ? (
                      <Image
                        src={image}
                        alt={post.title}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-secondary text-secondary-foreground">
                        <span className="text-sm font-medium">{t("news.no_image") || "No image"}</span>
                      </div>
                    )}
                    <Badge variant="secondary" className="absolute left-3 top-3 bg-card text-foreground">
                      {post.category}
                    </Badge>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <time dateTime={date}>{new Date(date).toLocaleDateString()}</time>
                    </div>
                    <h3 className="text-lg font-semibold leading-7 text-foreground">
                      <Link href="/blogs" className="hover:text-primary">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
                    <Button asChild variant="link" className="mt-4 h-auto p-0">
                      <Link href="/blogs">{t("news.read_more") || "Read more"}</Link>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {error && !loading && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            {t("news.fallback") || "Showing sample news while live updates are unavailable."}
          </p>
        )}
      </div>
    </section>
  );
}
