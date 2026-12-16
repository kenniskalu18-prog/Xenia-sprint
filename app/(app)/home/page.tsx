import { redirect } from "next/navigation";
export default async function Home({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  redirect(welcome ? "/learn?welcome=1" : "/learn");
}
