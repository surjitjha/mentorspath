import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import SignOutButton from "@/components/admin/SignOutButton";
import EditPostForm from "@/components/admin/EditPostForm";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "Edit Post — MentorsPath Admin",
  description: "Edit blog post.",
  path: "/admin/dashboard",
  noindex: true,
});

export default async function EditPostPage(props) {
  await requireAdminPage();

  const post = await prisma.post.findUnique({ where: { id: props.params.id } });
  if (!post) {
    notFound();
  }

  return (
    <>
      <div className="admin-topbar">
        <a href="/" className="logo"><span className="logo-mark">MP</span>MentorsPath Admin</a>
        <SignOutButton />
      </div>
      <div className="admin-wrap">
        <EditPostForm post={post} />
      </div>
    </>
  );
}