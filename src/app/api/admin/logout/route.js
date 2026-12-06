import { performLogout } from "@/lib/logout";

export async function POST(req) {
  return performLogout(req);
}
