import { repondre } from "@/lib/server/http";
import { creer } from "@/lib/server/parties";

export const POST = () => repondre(creer);
