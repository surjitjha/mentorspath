import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "@/components/admin/SignOutButton";
import EditPostForm from "@/components/admin/EditPostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage(props) {
  const token = cookies().get("mp_admin_session")?.value;
  if (!token || !verifyAdminSession(token)) {
    redirect("/admin");
  }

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